package com.splitmate.app

import android.app.Activity
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.provider.MediaStore
import android.provider.OpenableColumns
import android.util.Base64
import com.facebook.react.bridge.*
import java.io.ByteArrayOutputStream

class ProofPickerModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext), ActivityEventListener {

  private var pendingPromise: Promise? = null

  companion object {
    private const val REQ_GALLERY = 9101
    private const val REQ_CAMERA = 9102
    private const val REQ_DOCUMENT = 9103
    private const val MAX_BYTES = 8 * 1024 * 1024 // 8 MB
  }

  init {
    reactContext.addActivityEventListener(this)
  }

  override fun getName(): String = "ProofPicker"

  @ReactMethod
  fun pickImageFromGallery(promise: Promise) {
    val activity = reactContext.currentActivity
    if (activity == null) {
      promise.reject("NO_ACTIVITY", "No active screen to launch gallery")
      return
    }
    pendingPromise = promise
    val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
      type = "image/*"
      addCategory(Intent.CATEGORY_OPENABLE)
    }
    activity.startActivityForResult(Intent.createChooser(intent, "Select Payment Screenshot"), REQ_GALLERY)
  }

  @ReactMethod
  fun pickImageFromCamera(promise: Promise) {
    val activity = reactContext.currentActivity
    if (activity == null) {
      promise.reject("NO_ACTIVITY", "No active screen to launch camera")
      return
    }
    pendingPromise = promise
    val intent = Intent(MediaStore.ACTION_IMAGE_CAPTURE)
    activity.startActivityForResult(intent, REQ_CAMERA)
  }

  @ReactMethod
  fun pickDocument(promise: Promise) {
    val activity = reactContext.currentActivity
    if (activity == null) {
      promise.reject("NO_ACTIVITY", "No active screen to launch file picker")
      return
    }
    pendingPromise = promise
    val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
      type = "*/*"
      addCategory(Intent.CATEGORY_OPENABLE)
    }
    activity.startActivityForResult(intent, REQ_DOCUMENT)
  }

  override fun onNewIntent(intent: Intent) {}

  override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
    if (requestCode != REQ_GALLERY && requestCode != REQ_CAMERA && requestCode != REQ_DOCUMENT) {
      return
    }
    val promise = pendingPromise ?: return
    pendingPromise = null

    if (resultCode != Activity.RESULT_OK || data == null) {
      promise.reject("CANCELLED", "Selection cancelled")
      return
    }

    try {
      if (requestCode == REQ_CAMERA) {
        val bitmap = data.extras?.get("data") as? Bitmap
        if (bitmap == null) {
          promise.reject("CAMERA_ERROR", "Could not capture photo")
          return
        }
        val baos = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.JPEG, 85, baos)
        val bytes = baos.toByteArray()
        val base64 = Base64.encodeToString(bytes, Base64.NO_WRAP)
        val result = Arguments.createMap().apply {
          putString("uri", "data:image/jpeg;base64,$base64")
          putString("base64", "data:image/jpeg;base64,$base64")
          putString("mimeType", "image/jpeg")
          putString("fileName", "receipt_${System.currentTimeMillis()}.jpg")
          putInt("size", bytes.size)
          putBoolean("isImage", true)
        }
        promise.resolve(result)
        return
      }

      val uri: Uri = data.data ?: run {
        promise.reject("NO_URI", "No file selected")
        return
      }

      val contentResolver = reactContext.contentResolver
      val mimeType = contentResolver.getType(uri) ?: "application/octet-stream"
      val fileName = getFileName(uri) ?: "payment_proof_${System.currentTimeMillis()}"
      val bytes = contentResolver.openInputStream(uri)?.use { it.readBytes() }
        ?: throw Exception("Unable to read selected file")

      if (bytes.size > MAX_BYTES) {
        promise.reject("FILE_TOO_LARGE", "File size must be under 8 MB")
        return
      }

      val base64 = Base64.encodeToString(bytes, Base64.NO_WRAP)
      val dataUri = "data:$mimeType;base64,$base64"
      val isImage = mimeType.startsWith("image/")

      val result = Arguments.createMap().apply {
        putString("uri", uri.toString())
        putString("base64", dataUri)
        putString("mimeType", mimeType)
        putString("fileName", fileName)
        putInt("size", bytes.size)
        putBoolean("isImage", isImage)
      }
      promise.resolve(result)
    } catch (e: Exception) {
      promise.reject("PICKER_ERROR", e.message ?: "Failed to read file", e)
    }
  }

  private fun getFileName(uri: Uri): String? {
    var name: String? = null
    if (uri.scheme == "content") {
      reactContext.contentResolver.query(uri, null, null, null, null)?.use { cursor ->
        if (cursor.moveToFirst()) {
          val idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
          if (idx >= 0) name = cursor.getString(idx)
        }
      }
    }
    return name ?: uri.lastPathSegment
  }
}

