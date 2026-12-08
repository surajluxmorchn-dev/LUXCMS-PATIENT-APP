const DEPT_IMAGES = {
  pharmacy: require('../../assets/images/departments/pharmacy.png'),
  nursing: require('../../assets/images/departments/nursing.png'),
  physiotherapy: require('../../assets/images/departments/physiotherapy.png'),
  treatment_room: require('../../assets/images/departments/treatment_room.png'),
  laboratory: require('../../assets/images/departments/laboratory.png'),
  radiology: require('../../assets/images/departments/radiology.png'),
  emergency: require('../../assets/images/departments/emergency.png'),
  inpatient: require('../../assets/images/departments/inpatient.png'),
};

const DOCTOR_THUMBS = [
  require('../../assets/images/doctors/doc_priya_thumb.png'),
  require('../../assets/images/doctors/doc_arjun_thumb.png'),
  require('../../assets/images/doctors/doc_meena_thumb.png'),
  require('../../assets/images/doctors/doc_karthik_thumb.png'),
  require('../../assets/images/doctors/doc_neha_thumb.png'),
  require('../../assets/images/doctors/doc_rajesh_thumb.png'),
  require('../../assets/images/doctors/doc_ananya_thumb.png'),
  require('../../assets/images/doctors/doctor_ramesh_thumb.png'),
];

const DOCTOR_CUTOUTS = [
  require('../../assets/images/doctors/doc_priya_cutout.png'),
  require('../../assets/images/doctors/doc_arjun_cutout.png'),
  require('../../assets/images/doctors/doc_meena_cutout.png'),
  require('../../assets/images/doctors/doc_karthik_cutout.png'),
  require('../../assets/images/doctors/doc_neha_cutout.png'),
  require('../../assets/images/doctors/doc_rajesh_cutout.png'),
  require('../../assets/images/doctors/doc_ananya_cutout.png'),
  require('../../assets/images/doctors/doctor_ramesh_cutout.png'),
];

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const WEEKDAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday',
  'Thursday', 'Friday', 'Saturday',
];

export const getDepartmentVisual = (name = '') => {
  const lower = String(name).toLowerCase();
  if (lower.includes('pharm')) {
    return { image: DEPT_IMAGES.pharmacy, iconLib: 'fa5', iconName: 'capsules' };
  }
  if (lower.includes('nurs')) {
    return { image: DEPT_IMAGES.nursing, iconLib: 'fa5', iconName: 'user-nurse' };
  }
  if (lower.includes('physio')) {
    return { image: DEPT_IMAGES.physiotherapy, iconLib: 'fa5', iconName: 'walking' };
  }
  if (lower.includes('inject') || lower.includes('treatment')) {
    return { image: DEPT_IMAGES.treatment_room, iconLib: 'fa5', iconName: 'syringe' };
  }
  if (lower.includes('lab') || lower.includes('path')) {
    return { image: DEPT_IMAGES.laboratory, iconLib: 'fa5', iconName: 'flask' };
  }
  if (lower.includes('radio') || lower.includes('imag')) {
    return { image: DEPT_IMAGES.radiology, iconLib: 'fa5', iconName: 'x-ray' };
  }
  if (lower.includes('emerg') || lower.includes('casual')) {
    return { image: DEPT_IMAGES.emergency, iconLib: 'mci', iconName: 'alarm-light-outline' };
  }
  if (lower.includes('cardio') || lower.includes('heart')) {
    return { image: DEPT_IMAGES.inpatient, iconLib: 'mci', iconName: 'heart-pulse' };
  }
  if (lower.includes('neuro') || lower.includes('brain')) {
    return { image: DEPT_IMAGES.inpatient, iconLib: 'fa5', iconName: 'brain' };
  }
  if (lower.includes('ortho') || lower.includes('bone')) {
    return { image: DEPT_IMAGES.physiotherapy, iconLib: 'fa5', iconName: 'bone' };
  }
  if (lower.includes('pediat') || lower.includes('child')) {
    return { image: DEPT_IMAGES.nursing, iconLib: 'fa5', iconName: 'baby' };
  }
  if (lower.includes('derma') || lower.includes('skin')) {
    return { image: DEPT_IMAGES.treatment_room, iconLib: 'mci', iconName: 'face-woman-shimmer' };
  }
  if (lower.includes('gynec') || lower.includes('women')) {
    return { image: DEPT_IMAGES.nursing, iconLib: 'mci', iconName: 'human-female' };
  }
  if (lower.includes('ophth') || /\beye\b/.test(lower)) {
    return { image: DEPT_IMAGES.radiology, iconLib: 'fa5', iconName: 'eye' };
  }
  if (/\bent\b/.test(lower) || /\bear\b/.test(lower) || lower.includes('nose') || lower.includes('throat')) {
    return { image: DEPT_IMAGES.treatment_room, iconLib: 'mci', iconName: 'ear-hearing' };
  }
  if (lower.includes('gastro') || lower.includes('stomach')) {
    return { image: DEPT_IMAGES.pharmacy, iconLib: 'mci', iconName: 'stomach' };
  }
  if (lower.includes('pulmo') || lower.includes('lung')) {
    return { image: DEPT_IMAGES.emergency, iconLib: 'mci', iconName: 'lungs' };
  }
  if (lower.includes('psych') || lower.includes('mental')) {
    return { image: DEPT_IMAGES.inpatient, iconLib: 'mci', iconName: 'head-heart-outline' };
  }
  if (lower.includes('nephro') || lower.includes('kidney')) {
    return { image: DEPT_IMAGES.laboratory, iconLib: 'mci', iconName: 'water' };
  }
  if (lower.includes('dent') || lower.includes('tooth')) {
    return { image: DEPT_IMAGES.treatment_room, iconLib: 'fa5', iconName: 'tooth' };
  }
  if (lower.includes('onco') || lower.includes('cancer')) {
    return { image: DEPT_IMAGES.inpatient, iconLib: 'mci', iconName: 'ribbon' };
  }
  if (lower.includes('general') || lower.includes('med')) {
    return { image: DEPT_IMAGES.inpatient, iconLib: 'mci', iconName: 'stethoscope' };
  }
  return { image: DEPT_IMAGES.inpatient, iconLib: 'fa5', iconName: 'procedures' };
};

export const getDoctorImages = (doc = {}, index = 0) => {
  const remoteUri = doc?.profile_image || doc?.profileImageUrl;
  if (remoteUri && typeof remoteUri === 'string') {
    return {
      image: { uri: remoteUri },
      profileImage: { uri: remoteUri },
    };
  }
  const safeIdx = Math.abs(Number(index) || 0) % DOCTOR_THUMBS.length;
  return {
    image: DOCTOR_THUMBS[safeIdx],
    profileImage: DOCTOR_CUTOUTS[safeIdx],
  };
};

export const mapBackendDoctor = (doc = {}, departmentName = '', index = 0) => {
  const images = getDoctorImages(doc, index);
  const expYears = doc.experience_years;
  const experience =
    doc.experience ||
    (expYears !== undefined && expYears !== null ? `${expYears}+ Years` : '5+ Years');

  return {
    id: doc.doctor_id || doc.id || String(index + 1),
    doctor_id: doc.doctor_id || doc.id || '',
    department_id: doc.department_id || '',
    name: doc.full_name || doc.name || 'Doctor',
    specialty: doc.specialization || departmentName || doc.specialty || 'Specialist',
    department: departmentName || doc.department || doc.specialization || 'General Medicine',
    hospital: doc.hospital_name || doc.hospital || 'LUX Healthcare Hospital',
    qualification: doc.qualification || 'MBBS, MD',
    experience,
    experience_years: expYears,
    consultationFee: Number(doc.consultation_fee ?? doc.consultationFee ?? 0),
    rating: String(doc.rating || '4.9'),
    reviews: String(doc.reviews_count || doc.reviews || '120+'),
    availableToday:
      doc.available_today !== undefined
        ? Boolean(doc.available_today)
        : doc.is_active !== false,
    image: images.image,
    profileImage: images.profileImage,
    raw: doc,
  };
};

export const formatTime24To12 = (time24 = '') => {
  const match = String(time24).trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return String(time24 || '');
  const hour = Number(match[1]);
  const minute = match[2];
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${String(hour12).padStart(2, '0')}:${minute} ${period}`;
};

export const formatIsoDateToDisplay = (isoDate = '') => {
  const match = String(isoDate).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return String(isoDate || '');
  const monthIdx = Number(match[2]) - 1;
  return `${match[3]} ${MONTHS_SHORT[monthIdx] || match[2]} ${match[1]}`;
};

export const getWeekdayName = (isoDate = '') => {
  const match = String(isoDate).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return '';
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return isNaN(d.getTime()) ? '' : WEEKDAYS[d.getDay()];
};

export const formatDateObjToIso = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const formatDateObjToDisplay = (dateObj) => {
  const d = String(dateObj.getDate()).padStart(2, '0');
  const m = MONTHS_SHORT[dateObj.getMonth()];
  const y = dateObj.getFullYear();
  return `${d} ${m} ${y}`;
};
