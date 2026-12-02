import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { CurrencyCode, SUPPORTED_CURRENCIES } from '../../types';
import { Icon } from '../common/Icon';

interface AmountCalculatorModalProps {
  visible: boolean;
  initialAmount?: string;
  currency: CurrencyCode;
  onApply: (calculatedAmount: string) => void;
  onClose: () => void;
}

/**
 * Safe recursive-descent arithmetic evaluator (+, -, *, /, %)
 * without using eval or Function.
 */
export function evaluateMathExpression(expr: string): number | null {
  const cleaned = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  if (!cleaned) return 0;

  let pos = 0;

  const parseNumber = (): number | null => {
    let start = pos;
    if (cleaned[pos] === '+' || cleaned[pos] === '-') pos++;
    let hasDigit = false;
    let hasDot = false;
    while (pos < cleaned.length) {
      const ch = cleaned[pos];
      if (ch >= '0' && ch <= '9') {
        hasDigit = true;
        pos++;
      } else if (ch === '.' && !hasDot) {
        hasDot = true;
        pos++;
      } else {
        break;
      }
    }
    if (!hasDigit) return null;
    const val = parseFloat(cleaned.slice(start, pos));
    if (Number.isNaN(val) || !Number.isFinite(val)) return null;
    if (cleaned[pos] === '%') {
      pos++;
      return val / 100;
    }
    return val;
  };

  const parseFactor = (): number | null => {
    if (cleaned[pos] === '(') {
      pos++;
      const val = parseExpression();
      if (val === null || cleaned[pos] !== ')') return null;
      pos++;
      return val;
    }
    return parseNumber();
  };

  const parseTerm = (): number | null => {
    let left = parseFactor();
    if (left === null) return null;
    while (pos < cleaned.length && (cleaned[pos] === '*' || cleaned[pos] === '/')) {
      const op = cleaned[pos++];
      const right = parseFactor();
      if (right === null) return null;
      if (op === '*') left *= right;
      else {
        if (right === 0) return null;
        left /= right;
      }
    }
    return left;
  };

  const parseExpression = (): number | null => {
    let left = parseTerm();
    if (left === null) return null;
    while (pos < cleaned.length && (cleaned[pos] === '+' || cleaned[pos] === '-')) {
      const op = cleaned[pos++];
      const right = parseTerm();
      if (right === null) return null;
      if (op === '+') left += right;
      else left -= right;
    }
    return left;
  };

  const result = parseExpression();
  if (result === null || pos !== cleaned.length || !Number.isFinite(result)) {
    return null;
  }
  return Math.round(result * 100) / 100;
}

const KEY_ROWS: Array<Array<{ label: string; type: 'action' | 'op' | 'num' | 'eq' }>> = [
  [
    { label: 'C', type: 'action' },
    { label: '⌫', type: 'action' },
    { label: '%', type: 'op' },
    { label: '÷', type: 'op' },
  ],
  [
    { label: '7', type: 'num' },
    { label: '8', type: 'num' },
    { label: '9', type: 'num' },
    { label: '×', type: 'op' },
  ],
  [
    { label: '4', type: 'num' },
    { label: '5', type: 'num' },
    { label: '6', type: 'num' },
    { label: '-', type: 'op' },
  ],
  [
    { label: '1', type: 'num' },
    { label: '2', type: 'num' },
    { label: '3', type: 'num' },
    { label: '+', type: 'op' },
  ],
  [
    { label: '00', type: 'num' },
    { label: '0', type: 'num' },
    { label: '.', type: 'num' },
    { label: '=', type: 'eq' },
  ],
];

const OPERATORS = ['+', '-', '×', '÷'];

export const AmountCalculatorModal: React.FC<AmountCalculatorModalProps> = ({
  visible,
  initialAmount,
  currency,
  onApply,
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const { colors, typography, borderRadius, isDark } = useTheme();

  const [expression, setExpression] = useState('');

  useEffect(() => {
    if (visible) {
      const cleanInit = initialAmount && parseFloat(initialAmount) > 0 ? initialAmount : '';
      setExpression(cleanInit);
    }
  }, [visible, initialAmount]);

  const symbol = SUPPORTED_CURRENCIES[currency]?.symbol || '₹';

  // Evaluate trimmed expression (ignore trailing operator for live preview)
  const exprForPreview = expression.replace(/[+\-×÷]+$/, '');
  const previewVal = evaluateMathExpression(exprForPreview);
  const displayAmount = previewVal !== null && previewVal >= 0 ? previewVal : 0;

  const handleKeyPress = (label: string) => {
    if (label === 'C') {
      setExpression('');
      return;
    }
    if (label === '⌫') {
      setExpression(prev => prev.slice(0, -1));
      return;
    }
    if (label === '=') {
      const res = evaluateMathExpression(expression.replace(/[+\-×÷]+$/, ''));
      if (res !== null && res >= 0) {
        setExpression(res % 1 === 0 ? String(res) : res.toFixed(2));
      }
      return;
    }
    if (OPERATORS.includes(label)) {
      setExpression(prev => {
        if (!prev) return label === '-' ? '-' : '';
        const last = prev.slice(-1);
        if (OPERATORS.includes(last)) {
          return prev.slice(0, -1) + label;
        }
        return prev + label;
      });
      return;
    }
    if (label === '.') {
      setExpression(prev => {
        const segments = prev.split(/[+\-×÷]/);
        const currentSeg = segments[segments.length - 1] || '';
        if (currentSeg.includes('.')) return prev;
        return prev + (currentSeg === '' ? '0.' : '.');
      });
      return;
    }
    if (label === '%') {
      setExpression(prev => {
        if (!prev) return '';
        const last = prev.slice(-1);
        if (OPERATORS.includes(last) || last === '%') return prev;
        return prev + '%';
      });
      return;
    }
    setExpression(prev => prev + label);
  };

  const handleApply = () => {
    const finalVal = evaluateMathExpression(expression.replace(/[+\-×÷]+$/, ''));
    const safeVal = finalVal !== null && finalVal > 0 ? finalVal : 0;
    onApply(safeVal > 0 ? (safeVal % 1 === 0 ? String(safeVal) : safeVal.toFixed(2)) : '');
    onClose();
  };

  const sheetWidth = Math.min(windowWidth, 460);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.sheet,
                {
                  width: sheetWidth,
                  backgroundColor: colors.surface,
                  borderTopLeftRadius: borderRadius.xxl,
                  borderTopRightRadius: borderRadius.xxl,
                  paddingBottom: Math.max(insets.bottom, 16),
                  borderColor: isDark ? 'rgba(255,255,255,0.08)' : colors.border,
                },
              ]}
            >
              {/* Handle & Header */}
              <View style={styles.handleWrap}>
                <View style={[styles.handle, { backgroundColor: colors.border }]} />
              </View>

              <View style={[styles.header, { borderBottomColor: colors.borderSubtle }]}>
                <View>
                  <Text style={[typography.caption, { color: colors.primary, fontWeight: '700' }]}>
                    EXPENSE CALCULATOR
                  </Text>
                  <Text style={[typography.h3, { color: colors.textPrimary }]}>
                    Calculate Total Amount
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={onClose}
                  style={[styles.closeBtn, { backgroundColor: colors.surfaceVariant }]}
                >
                  <Icon name="close" size={18} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              {/* Display Screen */}
              <View
                style={[
                  styles.displayBox,
                  {
                    backgroundColor: colors.surfaceVariant,
                    borderColor: colors.borderSubtle,
                    borderRadius: borderRadius.lg,
                  },
                ]}
              >
                <Text
                  numberOfLines={2}
                  style={[
                    typography.bodyLarge,
                    { color: colors.textSecondary, textAlign: 'right', minHeight: 24 },
                  ]}
                >
                  {expression || '0'}
                </Text>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={[
                    typography.h1,
                    { color: colors.primary, textAlign: 'right', marginTop: 6, fontWeight: '800' },
                  ]}
                >
                  {symbol}
                  {displayAmount.toLocaleString('en-IN', {
                    minimumFractionDigits: displayAmount % 1 === 0 ? 0 : 2,
                    maximumFractionDigits: 2,
                  })}
                </Text>
              </View>

              {/* Keypad */}
              <View style={styles.keypad}>
                {KEY_ROWS.map((row, rIdx) => (
                  <View key={`row-${rIdx}`} style={styles.keyRow}>
                    {row.map(key => {
                      const isOp = key.type === 'op';
                      const isAction = key.type === 'action';
                      const isEq = key.type === 'eq';

                      const bg = isEq
                        ? colors.primary
                        : isOp
                          ? colors.primaryLight
                          : isAction
                            ? isDark
                              ? 'rgba(239, 102, 102, 0.16)'
                              : '#FEE2E2'
                            : colors.surfaceVariant;

                      const txtColor = isEq
                        ? '#FFFFFF'
                        : isOp
                          ? colors.primary
                          : isAction
                            ? colors.danger
                            : colors.textPrimary;

                      return (
                        <TouchableOpacity
                          key={key.label}
                          activeOpacity={0.7}
                          onPress={() => handleKeyPress(key.label)}
                          style={[
                            styles.keyBtn,
                            {
                              backgroundColor: bg,
                              borderRadius: borderRadius.md,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              typography.h3,
                              { color: txtColor, fontWeight: '700' },
                            ]}
                          >
                            {key.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ))}
              </View>

              {/* Apply Button */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleApply}
                style={[
                  styles.applyBtn,
                  {
                    backgroundColor: colors.primary,
                    borderRadius: borderRadius.md,
                  },
                ]}
              >
                <Icon name="check" size={18} color="#FFFFFF" />
                <Text style={[typography.buttonLarge, { color: '#FFFFFF', marginLeft: 8, fontWeight: '700' }]}>
                  Use {symbol}
                  {displayAmount.toLocaleString('en-IN', {
                    minimumFractionDigits: displayAmount % 1 === 0 ? 0 : 2,
                    maximumFractionDigits: 2,
                  })}
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    paddingHorizontal: 18,
  },
  handleWrap: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  displayBox: {
    marginTop: 14,
    padding: 14,
    borderWidth: 1,
  },
  keypad: {
    marginTop: 14,
    gap: 8,
  },
  keyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  keyBtn: {
    flex: 1,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtn: {
    marginTop: 14,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

