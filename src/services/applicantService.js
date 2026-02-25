import { collection, addDoc, getDocs, doc, getDoc, updateDoc, deleteDoc, serverTimestamp, query, orderBy, where } from 'firebase/firestore';
import { db } from '../firebase/config';

// School list
export const SCHOOLS = [
  'Wylie',
  'Sachse',
  'McKinney',
  'TrinityFalls',
  'Rockwall',
  'Fate'
];

// Interview status options (same as Hiring Report columns)
export const INTERVIEW_STATUSES = [
  'Pending',
  'Interview Scheduled',
  'Interview Attended',
  'Rejected',
  'NoShow',
  'Hired'
];

/**
 * Get all applicants
 */
export const getApplicants = async (schoolFilter = null) => {
  try {
    const applicantsRef = collection(db, 'applicants');
    let q;
    
    if (schoolFilter && schoolFilter !== 'All') {
      // Filter by school first, then sort in memory to avoid composite index requirement
      q = query(applicantsRef, where('school', '==', schoolFilter));
    } else {
      q = query(applicantsRef, orderBy('appliedDate', 'desc'));
    }
    
    const querySnapshot = await getDocs(q);
    
    const applicants = [];
    querySnapshot.forEach((doc) => {
      applicants.push({ id: doc.id, ...doc.data() });
    });
    
    // Sort by appliedDate if we filtered by school
    if (schoolFilter && schoolFilter !== 'All') {
      applicants.sort((a, b) => {
        const dateA = a.appliedDate ? new Date(a.appliedDate).getTime() : 0;
        const dateB = b.appliedDate ? new Date(b.appliedDate).getTime() : 0;
        return dateB - dateA; // Descending order
      });
    }
    
    return applicants;
  } catch (error) {
    console.error('Error getting applicants:', error);
    // If orderBy fails, try without it
    if (error.code === 'failed-precondition') {
      try {
        const applicantsRef = collection(db, 'applicants');
        const querySnapshot = await getDocs(applicantsRef);
        const applicants = [];
        querySnapshot.forEach((doc) => {
          applicants.push({ id: doc.id, ...doc.data() });
        });
        // Filter and sort in memory
        let filtered = schoolFilter && schoolFilter !== 'All' 
          ? applicants.filter(a => a.school === schoolFilter)
          : applicants;
        filtered.sort((a, b) => {
          const dateA = a.appliedDate ? new Date(a.appliedDate).getTime() : 0;
          const dateB = b.appliedDate ? new Date(b.appliedDate).getTime() : 0;
          return dateB - dateA;
        });
        return filtered;
      } catch (fallbackError) {
        throw error;
      }
    }
    throw error;
  }
};

/**
 * Get a single applicant by ID
 */
export const getApplicant = async (applicantId) => {
  try {
    const docRef = doc(db, 'applicants', applicantId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      throw new Error('Applicant not found');
    }
  } catch (error) {
    console.error('Error getting applicant:', error);
    throw error;
  }
};

/**
 * Add a new applicant
 */
export const addApplicant = async (applicantData) => {
  try {
    const docRef = await addDoc(collection(db, 'applicants'), {
      ...applicantData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error adding applicant:', error);
    throw error;
  }
};

/**
 * Update an applicant
 */
export const updateApplicant = async (applicantId, applicantData) => {
  try {
    const docRef = doc(db, 'applicants', applicantId);
    await updateDoc(docRef, {
      ...applicantData,
      updatedAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    console.error('Error updating applicant:', error);
    throw error;
  }
};

/**
 * Delete an applicant
 */
export const deleteApplicant = async (applicantId) => {
  try {
    const docRef = doc(db, 'applicants', applicantId);
    await deleteDoc(docRef);
    
    return { success: true };
  } catch (error) {
    console.error('Error deleting applicant:', error);
    throw error;
  }
};

/**
 * Search applicants by name, position, or phone
 */
export const searchApplicants = async (searchTerm, schoolFilter = null) => {
  try {
    const applicants = await getApplicants(schoolFilter);
    const term = searchTerm.toLowerCase();
    
    return applicants.filter(applicant => 
      applicant.name?.toLowerCase().includes(term) ||
      applicant.appliedPosition?.toLowerCase().includes(term) ||
      applicant.phoneNumber?.includes(term)
    );
  } catch (error) {
    console.error('Error searching applicants:', error);
    throw error;
  }
};
