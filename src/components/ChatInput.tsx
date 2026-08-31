import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Paperclip,
  X,
  Image as ImageIcon,
  Mic,
  MicOff,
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

type SpeechRecognitionEvent = Event & {
  results: SpeechRecognitionResultList;
};

type SpeechRecognitionErrorEvent = Event & {
  error: string;
};

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

type SpeechWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const [input, setInput] = useState("");
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(
    null,
  );

  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const inputBeforeSpeechRef = useRef("");

  /* =========================================================
     SPEECH RECOGNITION SETUP
  ========================================================= */

  useEffect(() => {
    const speechWindow = window as SpeechWindow;

    const SpeechRecognition =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-KE";

    recognition.onresult = (event) => {
      let finalTranscript = "";
      let interimTranscript = "";

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];

        const transcript = result[0].transcript;

        if (result.isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      const baseText = inputBeforeSpeechRef.current;

      const spokenText = (finalTranscript + interimTranscript).trim();

      if (!spokenText) {
        return;
      }

      const combinedText = baseText ? `${baseText} ${spokenText}` : spokenText;

      setInput(combinedText);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);

      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
      recognitionRef.current = null;
    };
  }, []);

  /* =========================================================
     TOGGLE DICTATION
  ========================================================= */

  const toggleDictation = () => {
    if (disabled || !speechSupported) {
      return;
    }

    const recognition = recognitionRef.current;

    if (!recognition) {
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
      return;
    }

    inputBeforeSpeechRef.current = input.trim();

    try {
      recognition.start();
      setIsListening(true);
    } catch (error) {
      console.error("Could not start speech recognition:", error);
      setIsListening(false);
    }
  };

  /* =========================================================
     IMAGE UPLOAD
  ========================================================= */

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert("Please choose an image smaller than 10 MB.");
      return;
    }

    if (selectedImage) {
      URL.revokeObjectURL(selectedImage.preview);
    }

    const preview = URL.createObjectURL(file);

    setSelectedImage({
      file,
      preview,
    });

    event.target.value = "";
  };

  const removeImage = () => {
    if (selectedImage) {
      URL.revokeObjectURL(selectedImage.preview);
    }

    setSelectedImage(null);
  };

  /* =========================================================
     FILE → BASE64
  ========================================================= */

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const result = reader.result;

        if (typeof result !== "string") {
          reject(new Error("Could not read image."));
          return;
        }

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

  /* =========================================================
     SUBMIT
  ========================================================= */

  const submit = async () => {
    const message = input.trim();

    if (!message && !selectedImage) {
      return;
    }

    if (disabled) {
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    try {
      let image: ImageData | undefined;

      if (selectedImage) {
        const base64 = await fileToBase64(selectedImage.file);

        image = {
          data: base64,
          mimeType: selectedImage.file.type,
        };
      }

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

  /* =========================================================
     CLEANUP IMAGE PREVIEW
  ========================================================= */

  useEffect(() => {
    return () => {
      if (selectedImage) {
        URL.revokeObjectURL(selectedImage.preview);
      }
    };
  }, [selectedImage]);

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="input-wrapper">
      {selectedImage && (
        <div className="selected-image">
          <img src={selectedImage.preview} alt="Selected crop" />

          <div className="selected-image-info">
            <ImageIcon size={15} />

            <span>{selectedImage.file.name}</span>
          </div>

          <button
            type="button"
            onClick={removeImage}
            disabled={disabled}
            aria-label="Remove image"
            title="Remove image"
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

        {/* ATTACHMENT */}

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

        {/* TEXT INPUT */}

        <textarea
          value={input}
          disabled={disabled}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              submit();
            }
          }}
          placeholder={
            disabled
              ? "AgriCare AI is thinking..."
              : selectedImage
                ? "Ask about this image..."
                : isListening
                  ? "Listening..."
                  : "Ask AgriCare AI about your farm..."
          }
          rows={1}
        />

        {/* DICTATION */}

        {speechSupported && (
          <button
            className={`voice-button ${isListening ? "listening" : ""}`}
            type="button"
            onClick={toggleDictation}
            disabled={disabled}
            aria-label={isListening ? "Stop dictation" : "Start dictation"}
            title={isListening ? "Stop dictation" : "Dictate message"}
          >
            {isListening ? <MicOff size={17} /> : <Mic size={17} />}
          </button>
        )}

        {/* SEND */}

        <button
          className="send-button"
          type="button"
          onClick={submit}
          disabled={disabled || (!input.trim() && !selectedImage)}
          aria-label="Send message"
          title="Send message"
        >
          <ArrowUp size={18} />
        </button>
      </div>

      <p className="input-note">
        AI-generated agricultural guidance may not always be accurate. Verify
        important decisions with a qualified agricultural professional.
      </p>
    </div>
  );
}

export default ChatInput;
