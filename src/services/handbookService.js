import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { collection, addDoc, getDocs, deleteDoc, doc, serverTimestamp, query, where } from 'firebase/firestore';
import { storage, db, auth } from '../firebase/config';

/**
 * Sanitize file name to remove special characters that could cause issues
 */
const sanitizeFileName = (fileName) => {
  // Get the file extension
  const extension = fileName.substring(fileName.lastIndexOf('.'));
  // Get the name without extension
  const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.'));
  // Replace special characters with underscores or remove them
  const sanitized = nameWithoutExt
    .replace(/[&<>:"/\\|?*]/g, '_') // Replace problematic characters
    .replace(/\s+/g, '_') // Replace spaces with underscores
    .replace(/_+/g, '_') // Replace multiple underscores with single
    .replace(/^_+|_+$/g, ''); // Remove leading/trailing underscores
  return sanitized + extension;
};

/**
 * Upload a handbook document to Firebase Storage
 */
export const uploadHandbook = async (file, fileName, category = 'new-hire-manual') => {
  try {
    // Check if user is authenticated
    if (!auth.currentUser) {
      throw new Error('You must be logged in to upload files. Please sign in and try again.');
    }

    // Validate file type - allow PDF, Word, and other common document types
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-word.document.macroEnabled.12',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    
    const allowedExtensions = /\.(pdf|doc|docx|xls|xlsx)$/i;
    
    if (!allowedTypes.includes(file.type) && !file.name.match(allowedExtensions)) {
      throw new Error('Only PDF, Word documents (.doc, .docx), and Excel files (.xls, .xlsx) are allowed');
    }

    // Sanitize the file name to avoid issues with special characters
    const sanitizedName = sanitizeFileName(fileName || file.name);
    
    // Create storage reference with sanitized name
    const storageRef = ref(storage, `handbooks/${Date.now()}_${sanitizedName}`);
    
    // Upload file
    const snapshot = await uploadBytes(storageRef, file);
    
    // Get download URL
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    // Ensure fileName has extension - use originalFileName if fileName doesn't have one
    const finalFileName = (fileName || file.name).includes('.') 
      ? (fileName || file.name) 
      : file.name;
    
    // Save metadata to Firestore
    const docRef = await addDoc(collection(db, 'handbooks'), {
      fileName: finalFileName, // Keep original name with extension for display
      sanitizedFileName: sanitizedName, // Store sanitized name
      originalFileName: file.name,
      downloadURL: downloadURL,
      storagePath: snapshot.ref.fullPath,
      fileType: file.type,
      fileSize: file.size,
      uploadedAt: serverTimestamp(),
      category: category
    });
    
    return { 
      success: true, 
      id: docRef.id,
      downloadURL: downloadURL,
      fileName: finalFileName
    };
  } catch (error) {
    console.error('Error uploading handbook:', error);
    // Provide more detailed error messages
    if (error.code === 'storage/unauthorized') {
      throw new Error('You do not have permission to upload files. Please make sure you are logged in and have the necessary permissions.');
    } else if (error.code === 'storage/canceled') {
      throw new Error('Upload was canceled. Please try again.');
    } else if (error.code === 'storage/unknown') {
      throw new Error('An unknown error occurred. Please check your Firebase configuration and storage rules.');
    } else if (error.message) {
      throw error;
    } else {
      throw new Error('Failed to upload handbook. Please try again.');
    }
  }
};

/**
 * Get all handbooks from Firestore
 */
export const getHandbooks = async (category = null) => {
  try {
    let q;
    if (category) {
      q = query(
        collection(db, 'handbooks'),
        where('category', '==', category)
      );
    } else {
      q = collection(db, 'handbooks');
    }
    
    const querySnapshot = await getDocs(q);
    const handbooks = [];
    
    querySnapshot.forEach((doc) => {
      handbooks.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    // Sort by uploaded date (newest first)
    handbooks.sort((a, b) => {
      const dateA = a.uploadedAt?.toDate?.() || new Date(0);
      const dateB = b.uploadedAt?.toDate?.() || new Date(0);
      return dateB - dateA;
    });
    
    return handbooks;
  } catch (error) {
    console.error('Error fetching handbooks:', error);
    throw error;
  }
};

/**
 * Delete a handbook
 */
export const deleteHandbook = async (handbookId, storagePath) => {
  try {
    // Delete from Firestore
    await deleteDoc(doc(db, 'handbooks', handbookId));
    
    // Delete from Storage
    if (storagePath) {
      const storageRef = ref(storage, storagePath);
      await deleteObject(storageRef);
    }
    
    return { success: true };
  } catch (error) {
    console.error('Error deleting handbook:', error);
    throw error;
  }
};

