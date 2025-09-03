import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertChatMessageSchema } from "@shared/schema";
import { RefreshCw, Send } from "lucide-react";
import { format } from "date-fns";
import { z } from "zod";

interface ChatMessage {
  id: string;
  content: string;
  createdAt: string;
  user: {
    username: string;
    name: string;
  } | null;
}

const chatFormSchema = insertChatMessageSchema.pick({ content: true });

export default function Chat() {
  const { data: authData } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: messages, isLoading, refetch } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat"],
    refetchInterval: 30000, // Auto-refresh every 30 seconds
  });

  const sendMessage = useMutation({
    mutationFn: async (data: z.infer<typeof chatFormSchema>) => {
      const response = await apiRequest("POST", "/api/chat", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat"] });
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send message",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const form = useForm<z.infer<typeof chatFormSchema>>({
    resolver: zodResolver(chatFormSchema),
    defaultValues: {
      content: "",
    },
  });

  const onSubmit = (data: z.infer<typeof chatFormSchema>) => {
    if (!authData?.user) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to send messages",
        variant: "destructive",
      });
      return;
    }
    sendMessage.mutate(data);
  };

  const handleRefresh = () => {
    refetch();
    toast({
      title: "Chat refreshed",
      description: "Messages have been updated",
    });
  };

  return (
    <div className="min-h-screen py-16 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-heading text-primary mb-4" data-testid="text-page-title">
            Community Chat
          </h1>
          <p className="text-lg text-muted-foreground">
            Share strategies, make friends, and talk cookies!
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>General Chat</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  data-testid="button-refresh-chat"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>

            <CardContent>
              {/* Messages */}
              <div className="h-64 overflow-y-auto mb-4 space-y-3 bg-muted/20 rounded-lg p-4">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-start space-x-3">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                    </div>
                  ))
                ) : !messages || messages.length === 0 ? (
                  <div className="text-center py-8" data-testid="text-no-messages">
                    <div className="text-4xl mb-2">💬</div>
                    <p className="text-muted-foreground">No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div 
                      key={message.id} 
                      className="flex items-start space-x-3"
                      data-testid={`message-${message.id}`}
                    >
                      <div className="w-8 h-8 bg-gradient-to-br from-accent to-primary rounded-full flex items-center justify-center text-primary-foreground text-sm font-bold">
                        {message.user?.username?.charAt(0).toUpperCase() || "?"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium text-foreground" data-testid={`text-username-${message.user?.username}`}>
                            {message.user?.username || "Unknown User"}
                          </span>
                          <span className="text-xs text-muted-foreground" data-testid={`text-timestamp-${message.id}`}>
                            {format(new Date(message.createdAt), 'HH:mm')}
                          </span>
                        </div>
                        <p className="text-muted-foreground break-words" data-testid={`text-content-${message.content}`}>
                          {message.content}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Message Input */}
              {authData?.user ? (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="flex space-x-3" data-testid="form-send-message">
                    <FormField
                      control={form.control}
                      name="content"
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input 
                              placeholder="Share your thoughts..." 
                              {...field}
                              data-testid="input-message-content"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <Button 
                      type="submit" 
                      disabled={sendMessage.isPending}
                      className="gradient-primary text-primary-foreground"
                      data-testid="button-send-message"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                </Form>
              ) : (
                <div className="text-center py-4 bg-muted/50 rounded-lg" data-testid="text-login-required">
                  <p className="text-muted-foreground">Please log in to participate in the chat</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
