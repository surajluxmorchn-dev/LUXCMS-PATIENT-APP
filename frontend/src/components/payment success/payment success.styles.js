import { Platform, StyleSheet } from 'react-native';
import { fontScale, hp, isNarrowDevice, isSmallDevice, moderateScale, scale, SCREEN_HEIGHT, SCREEN_WIDTH, wp } from '../../utils/responsive';
const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
        height: '100%'
    },
    scrollContent: {
        flexGrow: 1,
        paddingTop: isSmallDevice ? moderateScale(126) : Platform.OS === 'ios' ? moderateScale(168) : moderateScale(154),
        paddingHorizontal: isNarrowDevice ? moderateScale(14) : moderateScale(20),
        paddingBottom: Platform.OS === 'ios' ? moderateScale(96) : moderateScale(84),
        justifyContent: 'space-between',
        width: '100%',
        maxWidth: 520,
        alignSelf: 'center'
    },
    fixedContent: {
        flex: 1,
        width: '100%',
        justifyContent: 'space-between'
    },
    fixedContainer: {
        flex: 1,
        paddingTop: isSmallDevice ? moderateScale(104) : Platform.OS === 'ios' ? moderateScale(136) : moderateScale(124),
        paddingHorizontal: isNarrowDevice ? moderateScale(14) : moderateScale(20),
        paddingBottom: Platform.OS === 'ios' ? moderateScale(104) : moderateScale(90),
        justifyContent: 'space-between',
        width: '100%',
        maxWidth: 520,
        alignSelf: 'center',
    },
    backBtnWrap: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? moderateScale(48) : moderateScale(36),
        left: moderateScale(20),
        zIndex: 10
    },
    backBtn: {
        width: moderateScale(38),
        height: moderateScale(38),
        borderRadius: moderateScale(19),
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#0066FF',
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.12,
        shadowRadius: 6,
        elevation: 3,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.9)'
    },
    topContent: {
        alignItems: 'center',
        width: '100%',
        marginTop: moderateScale(92),
        marginBottom: moderateScale(2)
    },
    mainTitle: {
        fontSize: fontScale(23),
        fontWeight: '800',
        color: '#0A2540',
        fontFamily: 'PlusJakartaSans_800ExtraBold',
        textAlign: 'center',
        letterSpacing: -0.3,
        includeFontPadding: false,
        textAlignVertical: "center"
    },
    subtitle: {
        fontSize: fontScale(12.5),
        fontWeight: '500',
        color: '#475569',
        fontFamily: 'PlusJakartaSans_500Medium',
        textAlign: 'center',
        marginTop: moderateScale(8),
        lineHeight: fontScale(17),
        includeFontPadding: false,
        textAlignVertical: "center"
    },
    ecgDividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: moderateScale(8),
        marginTop: moderateScale(8),
        marginBottom: moderateScale(12)
    },
    ecgLine: {
        width: moderateScale(38),
        height: 1.2,
        backgroundColor: 'rgba(0, 102, 255, 0.3)'
    },
    ecgHeartBadge: {
        width: moderateScale(24),
        height: moderateScale(24),
        borderRadius: moderateScale(12),
        alignItems: 'center',
        justifyContent: 'center'
    },
    receiptCard: {
        width: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.92)',
        borderRadius: moderateScale(22),
        borderWidth: 1.2,
        borderColor: 'rgba(255, 255, 255, 0.98)',
        shadowColor: '#0066FF',
        shadowOffset: {
            width: 0,
            height: 6
        },
        shadowOpacity: 0.12,
        shadowRadius: 14,
        elevation: 4,
        overflow: 'hidden',
        position: 'relative',
        paddingBottom: moderateScale(14)
    },
    receiptHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: moderateScale(10)
    },
    receiptHeaderTab: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: moderateScale(7),
        paddingVertical: moderateScale(8),
        paddingHorizontal: moderateScale(14),
        borderBottomRightRadius: moderateScale(16),
        borderTopLeftRadius: moderateScale(20)
    },
    receiptHeaderText: {
        color: '#FFFFFF',
        fontSize: fontScale(13),
        fontWeight: '700',
        fontFamily: 'PlusJakartaSans_700Bold',
        includeFontPadding: false,
        textAlignVertical: "center"
    },
    receiptDotMatrix: {
        flexDirection: 'row',
        gap: moderateScale(3.5),
        paddingRight: moderateScale(14),
        paddingTop: moderateScale(8)
    },
    dotMatrixCol: {
        gap: moderateScale(3.5)
    },
    matrixDot: {
        width: 3.5,
        height: 3.5,
        borderRadius: 1.8,
        backgroundColor: '#CBD5E1'
    },
    receiptRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: moderateScale(16),
        paddingVertical: moderateScale(8),
        gap: moderateScale(12)
    },
    receiptIconCircle: {
        width: moderateScale(38),
        height: moderateScale(38),
        borderRadius: moderateScale(12),
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#DBEAFE'
    },
    receiptTextCol: {
        flex: 1,
        justifyContent: 'center'
    },
    receiptLabel: {
        fontSize: fontScale(11),
        fontWeight: '600',
        color: '#64748B',
        fontFamily: 'PlusJakartaSans_600SemiBold',
        marginBottom: moderateScale(2),
        includeFontPadding: false,
        textAlignVertical: "center"
    },
    receiptValueId: {
        fontSize: fontScale(14),
        fontWeight: '800',
        color: '#0A2540',
        fontFamily: 'PlusJakartaSans_800ExtraBold',
        letterSpacing: 0.3,
        includeFontPadding: false,
        textAlignVertical: "center"
    },
    receiptValueAmount: {
        fontSize: fontScale(16.5),
        fontWeight: '800',
        color: '#0A2540',
        fontFamily: 'PlusJakartaSans_800ExtraBold',
        includeFontPadding: false,
        textAlignVertical: "center"
    },
    receiptValueDate: {
        fontSize: fontScale(13),
        fontWeight: '700',
        color: '#0A2540',
        fontFamily: 'PlusJakartaSans_700Bold',
        includeFontPadding: false,
        textAlignVertical: "center"
    },
    rowDivider: {
        height: 1,
        backgroundColor: '#F1F5F9',
        marginHorizontal: moderateScale(16)
    },
    bottomSection: {
        width: '100%',
        gap: moderateScale(10),
        marginTop: -moderateScale(2),
        marginBottom: moderateScale(20)
    },
    downloadButton: {
        width: '100%',
        height: moderateScale(48),
        borderRadius: moderateScale(24),
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: moderateScale(14),
        shadowColor: '#0066FF',
        shadowOffset: {
            width: 0,
            height: 4
        },
        shadowOpacity: 0.32,
        shadowRadius: 10,
        elevation: 5,
        position: 'relative',
        overflow: 'hidden'
    },
    btnSpecular: {
        position: 'absolute',
        top: 1,
        left: moderateScale(20),
        right: moderateScale(20),
        height: moderateScale(9),
        borderRadius: moderateScale(4.5),
        backgroundColor: 'rgba(255, 255, 255, 0.28)'
    },
    downloadBtnLeftIcon: {
        width: moderateScale(28),
        alignItems: 'center',
        justifyContent: 'center'
    },
    downloadButtonText: {
        flex: 1,
        fontSize: fontScale(14),
        fontWeight: '700',
        color: '#FFFFFF',
        fontFamily: 'PlusJakartaSans_700Bold',
        textAlign: 'center',
        includeFontPadding: false,
        textAlignVertical: "center"
    },
    downloadBtnChevron: {
        width: moderateScale(24),
        height: moderateScale(24),
        borderRadius: moderateScale(12),
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center'
    },
    viewButton: {
        width: '100%',
        height: moderateScale(48),
        borderRadius: moderateScale(24),
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderWidth: 1.2,
        borderColor: '#BFDBFE',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: moderateScale(14),
        shadowColor: '#0066FF',
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 2
    },
    viewBtnLeftIcon: {
        width: moderateScale(28),
        alignItems: 'center',
        justifyContent: 'center'
    },
    viewButtonText: {
        flex: 1,
        fontSize: fontScale(14),
        fontWeight: '700',
        color: '#0A2540',
        fontFamily: 'PlusJakartaSans_700Bold',
        textAlign: 'center',
        includeFontPadding: false,
        textAlignVertical: "center"
    },
    viewBtnChevron: {
        width: moderateScale(24),
        height: moderateScale(24),
        borderRadius: moderateScale(12),
        alignItems: 'center',
        justifyContent: 'center'
    }
});
export default styles;