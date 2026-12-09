"use client"

import * as React from "react"
import { toast } from "sonner"
import { ImagePlus, Trash2 } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"

/**
 * Image upload field for forms: click or drag & drop, client-side preview
 * (data URL), remove button, type + size validation.
 * `value` is `string | null` (a preview URL) so it slots into any form state.
 */
function ImageField({
  id,
  label,
  description,
  accept = "image/png,image/jpeg,image/webp,image/gif",
  maxSizeMB = 5,
  value,
  onChange,
  className,
}: {
  id: string
  label: string
  description?: string
  accept?: string
  maxSizeMB?: number
  value: string | null
  onChange: (value: string | null) => void
  className?: string
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = React.useState(false)
  const acceptedTypes = React.useMemo(() => accept.split(","), [accept])

  const handleFile = React.useCallback(
    (file: File | undefined) => {
      if (!file) return
      if (!acceptedTypes.includes(file.type)) {
        toast.error("Unsupported file type", {
          description: `Allowed: ${acceptedTypes.map((t) => t.replace("image/", "")).join(", ")}`,
        })
        return
      }
      if (file.size > maxSizeMB * 1024 * 1024) {
        toast.error("Image is too large", {
          description: `Max size is ${maxSizeMB} MB (got ${(file.size / 1024 / 1024).toFixed(1)} MB).`,
        })
        return
      }
      const reader = new FileReader()
      reader.onload = () => onChange(reader.result as string)
      reader.readAsDataURL(file)
    },
    [acceptedTypes, maxSizeMB, onChange]
  )

  const pick = () => inputRef.current?.click()

  return (
    <Field className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div
        role="button"
        tabIndex={0}
        aria-label={`${label}: choose image`}
        onClick={pick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            pick()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          handleFile(e.dataTransfer.files?.[0])
        }}
        className={cn(
          "flex size-fit cursor-pointer flex-col items-center gap-2 rounded-xl p-1 outline-none",
          "focus-visible:ring-[3px] focus-visible:ring-ring/50",
          dragging && "bg-muted"
        )}
      >
        {value ? (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a just-uploaded file, not a remote asset */}
            <img
              src={value}
              alt={`${label} preview`}
              className="size-24 rounded-xl object-cover ring-1 ring-border"
            />
            <Button
              type="button"
              variant="secondary"
              size="icon-sm"
              aria-label="Remove image"
              className="absolute -top-2 -right-2 size-6 rounded-full shadow-sm"
              onClick={(e) => {
                e.stopPropagation()
                onChange(null)
                if (inputRef.current) inputRef.current.value = ""
              }}
            >
              <Trash2 />
            </Button>
          </div>
        ) : (
          <div
            className={cn(
              "flex size-24 flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed text-muted-foreground transition-colors",
              dragging && "border-primary bg-muted text-foreground"
            )}
          >
            <ImagePlus className="size-6" />
            <span className="px-2 text-center text-xs">
              Click or drag & drop
            </span>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0])
          e.target.value = ""
        }}
      />
      {description && <FieldDescription>{description}</FieldDescription>}
    </Field>
  )
}

export { ImageField }
