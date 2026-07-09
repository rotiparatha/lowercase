// Drag-and-drop image upload zone backed by Cloudinary (unsigned upload).
// Shows a preview once uploaded and allows removal.
//
// Requires two env vars (see .env.example):
//   VITE_CLOUDINARY_CLOUD_NAME     – your Cloudinary cloud name
//   VITE_CLOUDINARY_UPLOAD_PRESET  – an *unsigned* upload preset
import { useRef, useState } from 'react'
import { ImagePlus, Loader2, X } from 'lucide-react'
import './ImageUpload.css'

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

export default function ImageUpload({ value, folder, onChange }) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState(null)

  async function handleFile(file) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be under 10MB.')
      return
    }
    if (!CLOUD_NAME || !UPLOAD_PRESET) {
      setError('Image uploads are not configured yet (missing Cloudinary settings).')
      return
    }

    setError(null)
    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('upload_preset', UPLOAD_PRESET)
      if (folder) form.append('folder', folder)

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: 'POST', body: form }
      )
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error?.message || 'Upload failed')
      }
      onChange(data.secure_url)
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[upload] failed', err)
      setError(err.message || 'Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  function onDrop(e) {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files?.[0])
  }

  // Cloudinary unsigned uploads can't be deleted from the client, so we just
  // drop the reference. The orphaned file stays in Cloudinary (harmless).
  function remove() {
    onChange('')
  }

  if (value) {
    return (
      <div className="img-upload-preview">
        <img src={value} alt="Preview" />
        <button type="button" className="img-upload-remove" onClick={remove} aria-label="Remove image">
          <X size={16} />
        </button>
      </div>
    )
  }

  return (
    <div>
      <div
        className={`img-upload-zone ${dragging ? 'dragging' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
      >
        {uploading ? (
          <>
            <Loader2 size={22} className="spin-icon" />
            <span>Uploading…</span>
          </>
        ) : (
          <>
            <ImagePlus size={22} />
            <span>
              <strong>Click to upload</strong> or drag and drop an image
            </span>
            <span className="dim">PNG, JPG or GIF — up to 10MB</span>
          </>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {error && <p className="hint" style={{ color: 'var(--danger)' }}>{error}</p>}
    </div>
  )
}
