import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, MessageSquare, Trash2, RotateCcw, Info, Github, Plus } from "lucide-react";
import { useProjectStore } from "@/lib/store";
import { fetchProjects, askQuestion } from "@/lib/api";
import { ChatMessageComponent, TypingIndicator, ChatMessage } from "@/components/chat-message";
import { ChatInput } from "@/components/chat-input";
import { useToast } from "@/hooks/use-toast";
import { GitHubAnalyzeDialog } from "@/components/github-analyze-dialog";

const SAMPLE_QUESTIONS = [
  "What are the main security vulnerabilities in this project?",
  "Can you explain the critical issues found?",
  "What should I prioritize fixing first?",
  "Are there any code quality concerns?",
  "How can I improve the security score?",
];

export default function QA() {
  const [projects, setProjects] = useState<string[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { selectedProject, setSelectedProject} = useProjectStore();
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // // Fetch projects on component mount
  // useEffect(() => {
  //   fetchProjects().then(setProjects);
  // }, []);
  // //clear conv
  // setMessages([])
  // // Load project data when a project is selected (for existing projects)
  // useEffect(() => {
  //   if (!selectedProject) return;
    
  //   // Check if this project is newly analyzed (from GitHub) by seeing if it's already in projects list
  //   const isExistingProject = projects.includes(selectedProject);
    
  //   if (isExistingProject) {
  //     console.log('Loading data for existing project:', selectedProject);
  //     setLoading(true);
  //     Promise.all([
  //       fetchReport(selectedProject),
  //       getIssues(selectedProject)
  //     ]).then(([reportData, issuesData]) => {
  //       setReport(reportData);
  //       setIssues(issuesData);
  //       console.log('Project data loaded successfully');
  //     }).catch((error) => {
  //       console.error('Failed to load project data:', error);
  //       toast({
  //         title: "Error Loading Project",
  //         description: "Failed to load project data. QA functionality might be limited.",
  //         variant: "destructive",
  //       });
  //     }).finally(() => {
  //       setLoading(false);
  //     });
  //   }
  // }, [selectedProject, projects, setReport, setIssues, setLoading, toast])


  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (question: string) => {
    if (!selectedProject) {
      toast({
        title: "No Project Selected",
        description: "Please select a project to ask questions about",
        variant: "destructive",
      });
      return;
    }

    // Validate question
    if (!question || question.trim().length === 0) {
      toast({
        title: "Empty Question",
        description: "Please enter a question",
        variant: "destructive",
      });
      return;
    }
    // Add user message
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      type: "user",
      content: question.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await askQuestion(selectedProject, question);
      
      // Add agent response
      const agentMessage: ChatMessage = {
        id: `agent-${Date.now()}`,
        type: "agent",
        content: response.answer || 'I received an empty response. Please try asking again.',
        timestamp: new Date(),
        projectName: selectedProject,
      };

      setMessages(prev => [...prev, agentMessage]);
    } catch (error) {
      console.error("Failed to get answer:", error);
      
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        type: "agent",
        content: "I apologize, but I encountered an error while processing your question. Please try again later.",
        timestamp: new Date(),
        projectName: selectedProject,
      };

      setMessages(prev => [...prev, errorMessage]);
      
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to get answer",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSampleQuestion = (question: string) => {
    handleSendMessage(question);
  };

  const clearConversation = () => {
    setMessages([]);
  };

  if (!selectedProject) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
          className="mb-4"
        >
          <Bot className="w-20 h-20 text-primary mb-4 mx-auto" />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
            QA Agent
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Select a project to start asking questions about your code analysis
          </p>
          <p className="text-muted-foreground text-lg mb-8">
           Please Wait 15 sec , the servers are waking up...
           then paste a github link or select a project.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="w-full max-w-md"
        >
          <Select value={selectedProject || ''} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-full h-14 text-base bg-background border-2 border-border hover:border-primary transition-colors duration-200 shadow-lg">
              <SelectValue placeholder="Choose a project for Q&A" />
            </SelectTrigger>
            <SelectContent>
              {projects.map((project) => (
                <SelectItem key={project} value={project} className="text-base py-3">
                  {project}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {projects.length === 0 && (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-sm text-muted-foreground mt-4 text-center"
            >
              Loading available projects...
            </motion.p>
          )}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8 }}
            className="relative"
          >
            <div className="flex items-center my-4">
              <div className="flex-1 border-t border-muted-foreground/20"></div>
              <span className="px-3 text-sm text-muted-foreground bg-background">or</span>
              <div className="flex-1 border-t border-muted-foreground/20"></div>
            </div>
            
            <GitHubAnalyzeDialog>
              <Button 
                variant="outline" 
                size="lg" 
                className="w-full h-14 text-base border-2 border-dashed border-primary/30 hover:border-primary hover:bg-primary/5 transition-all duration-200"
              >
                <Github className="w-5 h-5 mr-2" />
                Paste GitHub Link
                <Plus className="w-4 h-4 ml-2 opacity-60" />
              </Button>
            </GitHubAnalyzeDialog>
            
            <p className="text-sm text-muted-foreground text-center mt-3">
              Enter a GitHub repository URL to clone and analyze
            </p>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
          className="text-center text-sm text-muted-foreground max-w-md"
        >
          <p>
            Once you select a project, you can ask questions about security vulnerabilities, 
            code quality issues, and get recommendations for improvements.
          </p>
        </motion.div>
      </motion.div>
    );
  }

  // Show loading state when project data is being loaded
//   if (selectedProject && loading) {
//     return (
//       <motion.div 
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         className="flex flex-col items-center justify-center h-96"
//       >
//         <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
//         <h2 className="text-xl font-semibold">Loading Project Data</h2>
//         <p className="text-muted-foreground">
//           Loading analysis data for {selectedProject}...
//         </p>
//         <motion.div
//           initial={{ opacity: 0, y: 10 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ delay: 0.5 }}
//           className="mt-4 text-sm text-muted-foreground max-w-md text-center"
//         >
//           This is needed for the QA agent to provide accurate answers
//         </motion.div>
//       </motion.div>
//     );
//   }


  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between pb-4 border-b border-border"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Bot className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              QA Agent
            </h1>
            <p className="text-sm text-muted-foreground">
              Ask questions about <Badge variant="outline">{selectedProject}</Badge>
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-[200px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {projects.map((project) => (
                <SelectItem key={project} value={project}>
                  {project}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {messages.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={clearConversation}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear
            </Button>
          )}
        </div>
      </motion.div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col min-h-0">
        {messages.length === 0 ? (
          /* Welcome Screen */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex flex-col items-center justify-center p-6"
          >
            <div className="max-w-2xl mx-auto text-center space-y-6">
              <div className="p-4 rounded-full bg-primary/10 w-fit mx-auto">
                <MessageSquare className="w-12 h-12 text-primary" />
              </div>
              
              <div>
                <h3 className="text-xl font-semibold mb-2">Start a conversation</h3>
                <p className="text-muted-foreground">
                  Ask me anything about your project's security analysis, code quality, or get recommendations for improvements.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-medium text-muted-foreground">Sample questions:</p>
                <div className="grid gap-2">
                  {SAMPLE_QUESTIONS.map((question, index) => (
                    <motion.button
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={() => handleSampleQuestion(question)}
                      className="p-3 text-left rounded-lg bg-muted/50 hover:bg-muted transition-colors text-sm"
                      disabled={isLoading}
                    >
                      {question}
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Messages */
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4 max-w-4xl mx-auto">
              {messages.map((message) => (
                <ChatMessageComponent
                  key={message.id}
                  message={message}
                />
              ))}
              
              <AnimatePresence>
                {isLoading && (
                  <TypingIndicator projectName={selectedProject} />
                )}
              </AnimatePresence>
              
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>
        )}

        {/* Chat Input */}
        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          placeholder={`Ask a question about ${selectedProject}...`}
        />
      </div>
    </div>
  );
}
