import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

let listener = null;

const getPopupTheme = (title = '', message = '') => {
  const combined = `${title} ${message}`.toLowerCase();
  if (
    combined.includes('error') ||
    combined.includes('fail') ||
    combined.includes('invalid') ||
    combined.includes('unable') ||
    combined.includes('missing') ||
    combined.includes('required')
  ) {
    return {
      icon: 'close-circle',
      color: '#EF4444',
      bgTint: '#FEE2E2',
      gradient: ['#DC2626', '#EF4444'],
    };
  }
  if (
    combined.includes('success') ||
    combined.includes('verified') ||
    combined.includes('saved') ||
    combined.includes('updated') ||
    combined.includes('completed') ||
    combined.includes('downloaded') ||
    combined.includes('registered') ||
    combined.includes('sent')
  ) {
    return {
      icon: 'checkmark-circle',
      color: '#10B981',
      bgTint: '#D1FAE5',
      gradient: ['#059669', '#10B981'],
    };
  }
  if (combined.includes('cancel') || combined.includes('warning') || combined.includes('confirm')) {
    return {
      icon: 'alert-circle',
      color: '#F59E0B',
      bgTint: '#FEF3C7',
      gradient: ['#D97706', '#F59E0B'],
    };
  }
  return {
    icon: 'information-circle',
    color: '#0066FF',
    bgTint: '#DBEAFE',
    gradient: ['#0047AB', '#0066FF'],
  };
};

export const showAlert = (title, message = '', buttons, options = {}) => {
  const normalizedButtons =
    Array.isArray(buttons) && buttons.length > 0
      ? buttons
      : [{ text: 'OK' }];

  if (listener) {
    listener({
      title: title || 'Notice',
      message: message || '',
      buttons: normalizedButtons,
      highlightLabel: options?.highlightLabel || '',
      highlightValue: options?.highlightValue || '',
    });
    return;
  }

  if (Platform.OS === 'web') {
    const text = [title, message].filter(Boolean).join('\n\n');
    if (typeof window !== 'undefined' && typeof window.alert === 'function') {
      window.alert(text);
    }
    if (typeof normalizedButtons[0]?.onPress === 'function') {
      normalizedButtons[0].onPress();
    }
    return;
  }

  Alert.alert(title, message, normalizedButtons);
};

export const showConfirm = (
  title,
  message = '',
  onConfirm,
  confirmText = 'Confirm'
) => {
  showAlert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmText, onPress: onConfirm },
  ]);
};

export function StyledAlertHost() {
  const [popup, setPopup] = useState(null);
  const scaleAnim = useRef(new Animated.Value(0.86)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    listener = (nextPopup) => {
      setPopup(nextPopup);
    };
    return () => {
      listener = null;
    };
  }, []);

  useEffect(() => {
    if (!popup) return;
    scaleAnim.setValue(0.86);
    opacityAnim.setValue(0);
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 90,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, [popup]);

  if (!popup) return null;

  const theme = getPopupTheme(popup.title, popup.message);
  const buttons = popup.buttons || [{ text: 'OK' }];

  const handlePressButton = (btn) => {
    setPopup(null);
    if (typeof btn?.onPress === 'function') {
      btn.onPress();
    }
  };

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => {
        const cancelBtn = buttons.find((b) => b.style === 'cancel') || buttons[0];
        handlePressButton(cancelBtn);
      }}
    >
      <Animated.View style={[styles.backdrop, { opacity: opacityAnim }]}>
        <Animated.View
          style={[
            styles.card,
            {
              opacity: opacityAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={[styles.iconRing, { backgroundColor: theme.bgTint }]}>
            <Ionicons name={theme.icon} size={38} color={theme.color} />
          </View>

          <Text style={styles.title}>{popup.title}</Text>
          {Boolean(popup.highlightValue) && (
            <View style={styles.highlightBox}>
              {Boolean(popup.highlightLabel) && (
                <Text style={styles.highlightLabel}>{popup.highlightLabel}</Text>
              )}
              <Text style={styles.highlightValue}>{popup.highlightValue}</Text>
            </View>
          )}
          {Boolean(popup.message) && (
            <Text style={styles.message}>{popup.message}</Text>
          )}

          <View
            style={[
              styles.btnRow,
              buttons.length === 1 && styles.btnRowSingle,
            ]}
          >
            {buttons.map((btn, idx) => {
              const isCancel = btn.style === 'cancel';
              const isPrimary =
                !isCancel && (idx === buttons.length - 1 || buttons.length === 1);

              if (isCancel || !isPrimary) {
                return (
                  <TouchableOpacity
                    key={`${btn.text}-${idx}`}
                    activeOpacity={0.8}
                    onPress={() => handlePressButton(btn)}
                    style={[
                      styles.secondaryBtn,
                      buttons.length > 1 && { flex: 1 },
                    ]}
                  >
                    <Text style={styles.secondaryBtnText}>{btn.text || 'Cancel'}</Text>
                  </TouchableOpacity>
                );
              }

              return (
                <TouchableOpacity
                  key={`${btn.text}-${idx}`}
                  activeOpacity={0.85}
                  onPress={() => handlePressButton(btn)}
                  style={[
                    styles.primaryBtnWrap,
                    buttons.length > 1 ? { flex: 1 } : { minWidth: 160, width: '100%' },
                  ]}
                >
                  <LinearGradient
                    colors={theme.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.primaryBtnGrad}
                  >
                    <Text style={styles.primaryBtnText}>{btn.text || 'OK'}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.52)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 26,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 26,
    paddingBottom: 22,
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    elevation: 14,
  },
  iconRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 8,
  },
  highlightBox: {
    width: '100%',
    backgroundColor: '#EFF6FF',
    borderWidth: 1.5,
    borderColor: '#93C5FD',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  highlightLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284C7',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 3,
  },
  highlightValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0047AB',
    letterSpacing: 1,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
    textAlign: 'center',
    marginBottom: 22,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
  },
  btnRowSingle: {
    justifyContent: 'center',
  },
  secondaryBtn: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  secondaryBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#475569',
  },
  primaryBtnWrap: {
    height: 46,
    borderRadius: 14,
    overflow: 'hidden',
  },
  primaryBtnGrad: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
