import { collection, addDoc, serverTimestamp, updateDoc, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Submit a new hire approval request
 */
export const submitNewHireApproval = async (formData) => {
  try {
    const docRef = await addDoc(collection(db, 'newHireApprovals'), {
      ...formData,
      timestamp: serverTimestamp(),
      approvalStatus: 'Pending',
      dateReviewed: null,
      reviewerName: null,
      executiveComments: null,
    });
    
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error submitting new hire approval:', error);
    throw error;
  }
};

/**
 * Submit a time-off request
 */
export const submitTimeOffRequest = async (formData) => {
  try {
    const docRef = await addDoc(collection(db, 'timeOffRequests'), {
      ...formData,
      timestamp: serverTimestamp(),
      approvalStatus: 'Pending',
      dateReviewed: null,
      reviewerName: null,
      executiveComments: null,
    });
    
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error submitting time-off request:', error);
    throw error;
  }
};

/**
 * Update approval status (for executives only)
 */
export const updateApprovalStatus = async (collectionName, docId, updateData) => {
  try {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, {
      ...updateData,
      dateReviewed: serverTimestamp(),
    });
    
    return { success: true };
  } catch (error) {
    console.error('Error updating approval status:', error);
    throw error;
  }
};

