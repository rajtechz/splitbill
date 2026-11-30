import Foundation
import AVFoundation
import CoreLocation
import UserNotifications
import Contacts
import UIKit
import UniformTypeIdentifiers
import React

@objc(PermissionManager)
class PermissionManager: NSObject, CLLocationManagerDelegate, UIImagePickerControllerDelegate, UINavigationControllerDelegate, UIDocumentPickerDelegate {
  private var locationManager: CLLocationManager?
  private var locationResolve: RCTPromiseResolveBlock?
  private var pickerResolve: RCTPromiseResolveBlock?
  private var pickerReject: RCTPromiseRejectBlock?

  @objc
  static func requiresMainQueueSetup() -> Bool {
    return false
  }

  // MARK: - 1. Camera Permission
  @objc
  func requestCameraPermission(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    AVCaptureDevice.requestAccess(for: .video) { granted in
      resolve(granted)
    }
  }

  @objc
  func checkCameraPermission(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    let status = AVCaptureDevice.authorizationStatus(for: .video)
    resolve(status == .authorized)
  }

  // MARK: - 2. Notification Permission
  @objc
  func requestNotificationPermission(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .badge, .sound]) { granted, error in
      if error != nil {
        resolve(false)
      } else {
        resolve(granted)
      }
    }
  }

  @objc
  func checkNotificationPermission(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    UNUserNotificationCenter.current().getNotificationSettings { settings in
      resolve(settings.authorizationStatus == .authorized)
    }
  }

  // MARK: - 3. Location Permission
  @objc
  func requestLocationPermission(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    DispatchQueue.main.async {
      self.locationManager = CLLocationManager()
      self.locationManager?.delegate = self
      self.locationResolve = resolve
      self.locationManager?.requestWhenInUseAuthorization()
    }
  }

  func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
    let status = manager.authorizationStatus
    if status != .notDetermined {
      locationResolve?(status == .authorizedWhenInUse || status == .authorizedAlways)
      locationResolve = nil
    }
  }

  @objc
  func checkLocationPermission(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    let status = CLLocationManager().authorizationStatus
    resolve(status == .authorizedWhenInUse || status == .authorizedAlways)
  }

  // MARK: - 4. Contacts Permission
  @objc
  func requestContactsPermission(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    CNContactStore().requestAccess(for: .contacts) { granted, _ in
      resolve(granted)
    }
  }

  @objc
  func checkContactsPermission(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    let status = CNContactStore.authorizationStatus(for: .contacts)
    resolve(status == .authorized)
  }

  // MARK: - 5. Payment Proof Picker (Gallery, Camera, Document/PDF)
  private func topViewController() -> UIViewController? {
    let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
    let keyWindow = scenes.flatMap { $0.windows }.first { $0.isKeyWindow } ?? scenes.first?.windows.first
    var top = keyWindow?.rootViewController
    while let presented = top?.presentedViewController {
      top = presented
    }
    return top
  }

  @objc
  func pickImageFromGallery(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    DispatchQueue.main.async {
      guard let presenter = self.topViewController() else {
        reject("NO_VIEW_CONTROLLER", "Unable to open photo library", nil)
        return
      }
      self.pickerResolve = resolve
      self.pickerReject = reject
      let picker = UIImagePickerController()
      picker.sourceType = .photoLibrary
      picker.delegate = self
      presenter.present(picker, animated: true)
    }
  }

  @objc
  func pickImageFromCamera(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    DispatchQueue.main.async {
      guard UIImagePickerController.isSourceTypeAvailable(.camera) else {
        reject("NO_CAMERA", "Camera is not available on this device", nil)
        return
      }
      guard let presenter = self.topViewController() else {
        reject("NO_VIEW_CONTROLLER", "Unable to open camera", nil)
        return
      }
      self.pickerResolve = resolve
      self.pickerReject = reject
      let picker = UIImagePickerController()
      picker.sourceType = .camera
      picker.delegate = self
      presenter.present(picker, animated: true)
    }
  }

  @objc
  func pickDocument(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    DispatchQueue.main.async {
      guard let presenter = self.topViewController() else {
        reject("NO_VIEW_CONTROLLER", "Unable to open document picker", nil)
        return
      }
      self.pickerResolve = resolve
      self.pickerReject = reject
      let picker = UIDocumentPickerViewController(forOpeningContentTypes: [UTType.item], asCopy: true)
      picker.allowsMultipleSelection = false
      picker.delegate = self
      presenter.present(picker, animated: true)
    }
  }

  func imagePickerControllerDidCancel(_ picker: UIImagePickerController) {
    picker.dismiss(animated: true)
    pickerReject?("CANCELLED", "Selection cancelled", nil)
    pickerResolve = nil
    pickerReject = nil
  }

  func imagePickerController(_ picker: UIImagePickerController, didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey: Any]) {
    picker.dismiss(animated: true)
    guard let resolve = pickerResolve, let reject = pickerReject else { return }
    pickerResolve = nil
    pickerReject = nil

    guard let image = info[.originalImage] as? UIImage else {
      reject("NO_IMAGE", "Could not read selected image", nil)
      return
    }

    // Resize large screenshots/photos to max 1400px on longest side for fast upload
    let maxDim: CGFloat = 1400
    var targetImage = image
    if max(image.size.width, image.size.height) > maxDim {
      let scale = maxDim / max(image.size.width, image.size.height)
      let newSize = CGSize(width: image.size.width * scale, height: image.size.height * scale)
      UIGraphicsBeginImageContextWithOptions(newSize, false, 1.0)
      image.draw(in: CGRect(origin: .zero, size: newSize))
      if let resized = UIGraphicsGetImageFromCurrentImageContext() {
        targetImage = resized
      }
      UIGraphicsEndImageContext()
    }

    guard let jpegData = targetImage.jpegData(compressionQuality: 0.78) else {
      reject("ENCODE_ERROR", "Failed to encode image", nil)
      return
    }

    let base64 = jpegData.base64EncodedString()
    let dataUri = "data:image/jpeg;base64,\(base64)"
    let fileUrl = info[.imageURL] as? URL
    let fileName = fileUrl?.lastPathComponent ?? "payment_proof_\(Int(Date().timeIntervalSince1970)).jpg"

    resolve([
      "uri": fileUrl?.absoluteString ?? dataUri,
      "base64": dataUri,
      "mimeType": "image/jpeg",
      "fileName": fileName,
      "size": jpegData.count,
      "isImage": true
    ])
  }

  func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
    pickerReject?("CANCELLED", "Selection cancelled", nil)
    pickerResolve = nil
    pickerReject = nil
  }

  func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
    guard let resolve = pickerResolve, let reject = pickerReject else { return }
    pickerResolve = nil
    pickerReject = nil

    guard let url = urls.first else {
      reject("NO_FILE", "No file selected", nil)
      return
    }

    let didAccess = url.startAccessingSecurityScopedResource()
    defer {
      if didAccess { url.stopAccessingSecurityScopedResource() }
    }

    do {
      let data = try Data(contentsOf: url)
      if data.count > 8 * 1024 * 1024 {
        reject("FILE_TOO_LARGE", "File size must be under 8 MB", nil)
        return
      }
      let utType = UTType(filenameExtension: url.pathExtension)
      let mimeType = utType?.preferredMIMEType ?? "application/octet-stream"
      let isImage = mimeType.hasPrefix("image/")
      let dataUri = "data:\(mimeType);base64,\(data.base64EncodedString())"

      resolve([
        "uri": isImage ? dataUri : url.absoluteString,
        "base64": dataUri,
        "mimeType": mimeType,
        "fileName": url.lastPathComponent,
        "size": data.count,
        "isImage": isImage
      ])
    } catch {
      reject("READ_ERROR", error.localizedDescription, error)
    }
  }
}

