import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Image as ImageIcon, ZoomIn, X } from 'lucide-react'

interface ProductImagesProps {
  imageCode?: string | null
  productName?: string
  className?: string
  showThumbnails?: boolean
  maxImages?: number
}

export default function ProductImages({ 
  imageCode, 
  productName = 'Product',
  className = '',
  showThumbnails = true,
  maxImages = 10
}: ProductImagesProps) {
  const [images, setImages] = useState<string[]>([])
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)

  // Common image extensions to check
  const imageExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif']
  
  // Base path for images - you can configure this
  const imagePath = '/images' // This should point to your images directory

  useEffect(() => {
    if (!imageCode) {
      setImages([])
      setError(null)
      return
    }

    findImages()
  }, [imageCode])

  const findImages = async () => {
    if (!imageCode) return

    setLoading(true)
    setError(null)
    const foundImages: string[] = []

    try {
      // Check for main image (without number suffix)
      for (const ext of imageExtensions) {
        const mainImageUrl = `${imagePath}/${imageCode}.${ext}`
        if (await imageExists(mainImageUrl)) {
          foundImages.push(mainImageUrl)
          break // Only add the first matching extension for main image
        }
      }

      // Check for numbered images (imageCode-1, imageCode-2, etc.)
      for (let i = 1; i <= maxImages; i++) {
        let imageFound = false
        for (const ext of imageExtensions) {
          const numberedImageUrl = `${imagePath}/${imageCode}-${i}.${ext}`
          if (await imageExists(numberedImageUrl)) {
            foundImages.push(numberedImageUrl)
            imageFound = true
            break // Only add the first matching extension for this number
          }
        }
        // If no image found for this number, stop looking for higher numbers
        if (!imageFound && foundImages.length > 0) {
          break
        }
      }

      setImages(foundImages)
      setCurrentImageIndex(0)
      
      if (foundImages.length === 0) {
        setError('No images found')
      }
    } catch (err) {
      setError('Error loading images')
      console.error('Error finding images:', err)
    } finally {
      setLoading(false)
    }
  }

  const imageExists = async (url: string): Promise<boolean> => {
    return new Promise((resolve) => {
      const img = new Image()
      img.onload = () => resolve(true)
      img.onerror = () => resolve(false)
      img.src = url
    })
  }

  const nextImage = () => {
    if (images.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % images.length)
    }
  }

  const prevImage = () => {
    if (images.length > 1) {
      setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
    }
  }

  const goToImage = (index: number) => {
    setCurrentImageIndex(index)
  }

  if (!imageCode) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 text-gray-400 ${className}`}>
        <div className="text-center">
          <ImageIcon className="h-8 w-8 mx-auto mb-2" />
          <p className="text-sm">No image code</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 ${className}`}>
        <div className="text-center text-gray-500">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-sm">Loading images...</p>
        </div>
      </div>
    )
  }

  if (error || images.length === 0) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 text-gray-400 ${className}`}>
        <div className="text-center">
          <ImageIcon className="h-8 w-8 mx-auto mb-2" />
          <p className="text-sm">No image found</p>
          <p className="text-xs text-gray-400">{imageCode}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative ${className}`}>
      {/* Main Image */}
      <div className="relative group">
        <img
          src={images[currentImageIndex]}
          alt={`${productName} - Image ${currentImageIndex + 1}`}
          className="w-full h-full object-cover rounded-lg"
          onError={() => setError('Failed to load image')}
        />
        
        {/* Image Navigation Arrows (only show if multiple images) */}
        {images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-opacity-70"
              title="Previous image"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-opacity-70"
              title="Next image"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Zoom button */}
        <button
          onClick={() => setShowModal(true)}
          className="absolute top-2 right-2 bg-black bg-opacity-50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-opacity-70"
          title="View full size"
        >
          <ZoomIn className="h-4 w-4" />
        </button>

        {/* Image counter */}
        {images.length > 1 && (
          <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
            {currentImageIndex + 1} / {images.length}
          </div>
        )}
      </div>

      {/* Thumbnails (only show if multiple images and showThumbnails is true) */}
      {images.length > 1 && showThumbnails && (
        <div className="flex space-x-2 mt-2 overflow-x-auto">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => goToImage(index)}
              className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                index === currentImageIndex 
                  ? 'border-blue-500' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <img
                src={image}
                alt={`Thumbnail ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Full-size modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
          <div className="relative max-w-4xl max-h-4xl w-full h-full p-4">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
            >
              <X className="h-8 w-8" />
            </button>
            
            <img
              src={images[currentImageIndex]}
              alt={`${productName} - Full size`}
              className="w-full h-full object-contain"
            />

            {/* Navigation in modal */}
            {images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 p-2"
                >
                  <ChevronLeft className="h-8 w-8" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 p-2"
                >
                  <ChevronRight className="h-8 w-8" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}