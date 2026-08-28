import { useRef, useState } from "react";
import {
  ArrowUp,
  Paperclip,
  X,
  Image as ImageIcon,
} from "lucide-react";

type ImageData = {
  data: string;
  mimeType: string;
};

type SelectedImage = {
  file: File;
  preview: string;
};

type ChatInputProps = {
  onSend: (message: string, image?: ImageData) => void;
  disabled?: boolean;
};

function ChatInput({
  onSend,
  disabled = false,
}: ChatInputProps) {
  const [input, setInput] = useState("");
  const [selectedImage, setSelectedImage] =
    useState<SelectedImage | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    // Keep uploads reasonably small.
    if (file.size > 10 * 1024 * 1024) {
      alert("Please choose an image smaller than 10 MB.");
      return;
    }

    // Clean up an old preview if one exists.
    if (selectedImage) {
      URL.revokeObjectURL(selectedImage.preview);
    }

    const preview = URL.createObjectURL(file);

    setSelectedImage({
      file,
      preview,
    });
  };

  const removeImage = () => {
    if (selectedImage) {
      URL.revokeObjectURL(selectedImage.preview);
    }

    setSelectedImage(null);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const result = reader.result;

        if (typeof result !== "string") {
          reject(new Error("Could not read image."));
          return;
        }

        // FileReader returns:
        // data:image/jpeg;base64,XXXXXX
        //
        // Gemini only needs the actual base64 portion.
        const base64 = result.split(",")[1];

        if (!base64) {
          reject(new Error("Could not encode image."));
          return;
        }

        resolve(base64);
      };

      reader.onerror = () => {
        reject(new Error("Could not read image."));
      };

      reader.readAsDataURL(file);
    });
  };

  const submit = async () => {
    const message = input.trim();

    // Allow image-only messages.
    if (!message && !selectedImage) return;

    if (disabled) return;

    try {
      let image: ImageData | undefined;

      if (selectedImage) {
        const base64 = await fileToBase64(
          selectedImage.file
        );

        image = {
          data: base64,
          mimeType: selectedImage.file.type,
        };
      }

      // If the user uploaded only an image, provide a useful
      // default question for Gemini.
      const finalMessage =
        message ||
        "Please analyze this agricultural image. What do you observe, what could be causing the problem, and what should I check next?";

      onSend(finalMessage, image);

      setInput("");
      removeImage();
    } catch (error) {
      console.error("Image processing error:", error);
      alert("Unable to process the image. Please try again.");
    }
  };

  return (
    <div className="input-wrapper">
      {selectedImage && (
        <div className="selected-image">
          <img
            src={selectedImage.preview}
            alt="Selected crop"
          />

          <div className="selected-image-info">
            <ImageIcon size={15} />

            <span>{selectedImage.file.name}</span>
          </div>

          <button
            type="button"
            onClick={removeImage}
            disabled={disabled}
            aria-label="Remove image"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="input-box">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/heic,image/heif"
          onChange={handleFileChange}
          hidden
        />

        <button
          className="attachment-button"
          type="button"
          aria-label="Attach image"
          title="Upload crop image"
          disabled={disabled}
          onClick={() => fileInputRef.current?.click()}
        >
          <Paperclip size={18} />
        </button>

        <textarea
          value={input}
          disabled={disabled}
          onChange={(event) =>
            setInput(event.target.value)
          }
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey
            ) {
              event.preventDefault();
              submit();
            }
          }}
          placeholder={
            disabled
              ? "AgriCare AI is thinking..."
              : selectedImage
              ? "Ask about this image..."
              : "Ask AgriCare AI about your farm..."
          }
          rows={1}
        />

        <button
          className="send-button"
          type="button"
          onClick={submit}
          disabled={
            disabled ||
            (!input.trim() && !selectedImage)
          }
          aria-label="Send message"
        >
          <ArrowUp size={18} />
        </button>
      </div>

      <p className="input-note">
        AI-generated agricultural guidance may not always
        be accurate. Verify important decisions with a
        qualified agricultural professional.
      </p>
    </div>
  );
}

export default ChatInput;