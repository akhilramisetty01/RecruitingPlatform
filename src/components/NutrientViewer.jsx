import { useEffect, useRef, useState } from 'react';
import { FileText } from 'lucide-react';

export default function NutrientViewer({ documentUrl, fileName }) {
  const containerRef = useRef(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    let cleanup = () => {};
    let isMounted = true;

    (async () => {
      try {
        setLoading(true);
        setError(null);
        
        const NutrientViewer = (await import('@nutrient-sdk/viewer')).default;
        
        // Unload any previous instance - important for React StrictMode
        if (container) {
          try {
            NutrientViewer.unload(container);
            // Wait a bit for unload to complete
            await new Promise(resolve => setTimeout(resolve, 100));
          } catch (e) {
            // Ignore unload errors
          }
        }
        
        if (!isMounted || !container) return;

        if (container && NutrientViewer && documentUrl) {
          // Wait for container to be properly rendered and measured
          await new Promise((resolve, reject) => {
            let attempts = 0;
            const maxAttempts = 50; // 5 seconds max
            const checkDimensions = () => {
              attempts++;
              const rect = container.getBoundingClientRect();
              if (rect.width > 0 && rect.height > 0) {
                console.log('Container has dimensions:', rect);
                resolve();
              } else if (attempts >= maxAttempts) {
                console.warn('Container dimensions timeout, proceeding anyway');
                resolve(); // Proceed even without dimensions
              } else {
                requestAnimationFrame(checkDimensions);
              }
            };
            // Give it a frame to render
            requestAnimationFrame(() => {
              setTimeout(checkDimensions, 50);
            });
          });
          
          if (!isMounted) return;
          
          let documentSource = documentUrl;
          let documentArrayBuffer = null;
          
          // Try to fetch the file as ArrayBuffer for better compatibility
          try {
            const response = await fetch(documentUrl);
            if (!response.ok) {
              throw new Error(`Failed to fetch document: ${response.statusText}`);
            }
            documentArrayBuffer = await response.arrayBuffer();
            // Use ArrayBuffer directly - Nutrient SDK supports this
            documentSource = documentArrayBuffer;
            console.log('Using ArrayBuffer for document');
          } catch (fetchError) {
            console.warn('Fetch failed, trying URL directly:', fetchError);
            // If fetch fails, try using the URL directly
            documentSource = documentUrl;
          }
          
          // baseUrl should point to the root where nutrient-viewer-lib folder is located
          const baseUrl = `${window.location.protocol}//${window.location.host}/`;
          
          console.log('Loading Nutrient viewer with:', { documentSource, baseUrl, fileName });
          
          try {
            console.log('Calling NutrientViewer.load...');
            
            // Use static load method - it returns a promise
            const loadPromise = NutrientViewer.load({
              container,
              document: documentSource,
              baseUrl: baseUrl,
            });
            
            console.log('Load promise created, waiting...');
            
            // Wait for the promise to resolve
            const loadResult = await loadPromise;
            
            console.log('Nutrient viewer load result:', loadResult);
            console.log('Container after load:', {
              children: container?.children?.length,
              innerHTML: container?.innerHTML?.substring(0, 100)
            });
            
            // Hide loading after a short delay to allow rendering
            // Even if container looks empty, Nutrient might be rendering
            setTimeout(() => {
              if (isMounted) {
                console.log('Hiding loading state');
                setLoading(false);
              }
            }, 500);
            
          } catch (loadError) {
            console.error('Error in NutrientViewer.load:', loadError);
            throw new Error(`Failed to load document: ${loadError.message || 'Unknown error'}`);
          }
          
          cleanup = () => {
            if (container) {
              NutrientViewer.unload(container);
            }
          };
        }
      } catch (error) {
        if (isMounted) {
          console.error('Error loading Nutrient viewer:', error);
          setError(error.message || 'Failed to load document');
          setLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
      cleanup();
    };
  }, [documentUrl, fileName]);

  if (error) {
    return (
      <div className="p-12 text-center h-full flex flex-col items-center justify-center">
        <FileText className="h-20 w-20 mx-auto mb-6 text-gray-400" />
        <p className="text-gray-600 mb-6 text-lg">
          Error loading document: {error}
        </p>
        <a
          href={documentUrl}
          download={fileName}
          className="btn-primary inline-flex items-center gap-2"
        >
          <FileText className="h-5 w-5" />
          Download to View
        </a>
      </div>
    );
  }

  return (
    <div style={{ 
      height: '100%', 
      width: '100%', 
      position: 'relative',
      minHeight: '600px',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div 
        ref={containerRef} 
        style={{ 
          flex: 1,
          height: '100%', 
          width: '100%',
          minHeight: '600px',
          position: 'relative', // Required by Nutrient SDK
          display: 'block', // Always visible so Nutrient can measure it
          opacity: loading ? 0 : 1, // Use opacity instead of visibility
          pointerEvents: loading ? 'none' : 'auto'
        }} 
      />
      {loading && (
        <div 
          className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            pointerEvents: 'auto'
          }}
        >
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading document...</p>
          </div>
        </div>
      )}
    </div>
  );
}

