
export type Message = {
  id: number;
  role: "user" | "assistant";
  content: string;

  // Optional image attached to the message
  image?: {
    data: string;
    mimeType: string;
  };
};

export type Chat = {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
};

