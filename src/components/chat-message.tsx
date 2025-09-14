import { motion } from "framer-motion";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bot, User, Copy, Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export interface ChatMessage {
  id: string;
  type: "user" | "agent";
  content: string;
  timestamp: Date;
  projectName?: string;
}

interface ChatMessageProps {
  message: ChatMessage;
  isLatest?: boolean;
}

export function ChatMessageComponent({ message, isLatest = false }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.type === "user";
  const safeContent = message.content || '';
  if(!message.id || !message.timestamp){
    return null;
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(safeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
    >
      {!isUser && (
        <Avatar className="w-8 h-8 mt-1">
          <AvatarFallback className="bg-primary text-primary-foreground">
            <Bot className="w-4 h-4" />
          </AvatarFallback>
        </Avatar>
      )}

      <div className={`max-w-[80%] ${isUser ? "order-1" : "order-2"}`}>
        <Card className={`${
          isUser 
            ? "bg-primary text-primary-foreground border-primary" 
            : "bg-muted/50 border-border"
        }`}>
          <CardContent className="p-3">
            <div className="space-y-2">
              {!isUser && message.projectName && (
                <Badge variant="outline" className="text-xs">
                  {message.projectName}
                </Badge>
              )}
              
              <div className={`text-sm leading-relaxed ${
                isUser ? "text-primary-foreground" : "text-foreground"
              }`}>
                {safeContent.split('\n').map((line, index) => (
                  <div key={index}>
                    {line}
                    {index <safeContent.split('\n').length - 1 && <br />}
                  </div>
                ))}
              </div>
              
              <div className="flex items-center justify-between mt-2">
                <span className={`text-xs ${
                  isUser ? "text-primary-foreground/70" : "text-muted-foreground"
                }`}>
                  {message.timestamp.toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </span>
                
                {!isUser && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopy}
                    className="h-6 w-6 p-0 opacity-60 hover:opacity-100"
                  >
                    {copied ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {isUser && (
        <Avatar className="w-8 h-8 mt-1">
          <AvatarFallback className="bg-secondary">
            <User className="w-4 h-4" />
          </AvatarFallback>
        </Avatar>
      )}
    </motion.div>
  );
}

interface TypingIndicatorProps {
  projectName?: string;
}

export function TypingIndicator({ projectName }: TypingIndicatorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex gap-3 justify-start"
    >
      <Avatar className="w-8 h-8 mt-1">
        <AvatarFallback className="bg-primary text-primary-foreground">
          <Bot className="w-4 h-4" />
        </AvatarFallback>
      </Avatar>
      
      <div className="max-w-[80%]">
        <Card className="bg-muted/50 border-border">
          <CardContent className="p-3">
            <div className="space-y-2">
              {projectName && (
                <Badge variant="outline" className="text-xs">
                  {projectName}
                </Badge>
              )}
              
              <div className="flex items-center space-x-1">
                <span className="text-sm text-muted-foreground">Agent is typing</span>
                <div className="flex space-x-1">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-1 h-1 bg-muted-foreground rounded-full"
                      animate={{
                        y: [0, -4, 0],
                        opacity: [0.7, 1, 0.7],
                      }}
                      transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        delay: i * 0.2,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
