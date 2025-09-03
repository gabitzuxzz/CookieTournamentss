import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertTournamentSchema } from "@shared/schema";
import { Users, Trophy, DollarSign, MessageCircle, Plus, Edit, Trash, Ban, Shield } from "lucide-react";
import { format } from "date-fns";
import { z } from "zod";

interface AdminStats {
  totalUsers: number;
  activeTournaments: number;
  totalPrizes: string;
  chatMessages: number;
}

interface AdminUser {
  id: string;
  username: string;
  name: string;
  country: string;
  points: number;
  isAdmin: boolean;
  createdAt: string;
}

interface AdminTournament {
  id: string;
  name: string;
  description: string;
  game: string;
  maxParticipants: number;
  participantCount: number;
  prize: string;
  date: string;
  status: string;
}

interface AdminChatMessage {
  id: string;
  content: string;
  createdAt: string;
  user: {
    username: string;
    name: string;
  } | null;
}

const tournamentFormSchema = insertTournamentSchema.extend({
  date: z.string().min(1, "Date is required"),
});

export default function Admin() {
  const { data: authData } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCreateTournamentOpen, setIsCreateTournamentOpen] = useState(false);
  const [editingTournament, setEditingTournament] = useState<AdminTournament | null>(null);

  // Redirect if not admin
  if (authData && !authData.user?.isAdmin) {
    return (
      <div className="min-h-screen py-16 bg-background flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <Shield className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-2">Access Denied</h2>
            <p className="text-muted-foreground">You don't have permission to access this page.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Queries
  const { data: users, isLoading: usersLoading } = useQuery<AdminUser[]>({
    queryKey: ["/api/admin/users"],
    enabled: !!authData?.user?.isAdmin,
  });

  const { data: tournaments, isLoading: tournamentsLoading } = useQuery<AdminTournament[]>({
    queryKey: ["/api/tournaments"],
    enabled: !!authData?.user?.isAdmin,
  });

  const { data: chatMessages, isLoading: chatLoading } = useQuery<AdminChatMessage[]>({
    queryKey: ["/api/chat"],
    enabled: !!authData?.user?.isAdmin,
  });

  // Calculate stats
  const stats: AdminStats = {
    totalUsers: users?.length || 0,
    activeTournaments: tournaments?.filter(t => t.status !== "completed").length || 0,
    totalPrizes: tournaments?.reduce((sum, t) => {
      const prize = parseFloat(t.prize.replace(/[^0-9.]/g, ''));
      return sum + (isNaN(prize) ? 0 : prize);
    }, 0).toLocaleString('en-US', { style: 'currency', currency: 'USD' }) || "$0",
    chatMessages: chatMessages?.length || 0,
  };

  // Tournament form
  const tournamentForm = useForm<z.infer<typeof tournamentFormSchema>>({
    resolver: zodResolver(tournamentFormSchema),
    defaultValues: {
      name: "",
      description: "",
      game: "",
      maxParticipants: 16,
      prize: "",
      date: "",
    },
  });

  // Mutations
  const createTournament = useMutation({
    mutationFn: async (data: z.infer<typeof tournamentFormSchema>) => {
      const tournamentData = {
        ...data,
        date: new Date(data.date).toISOString(),
      };
      const response = await apiRequest("POST", "/api/tournaments", tournamentData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      setIsCreateTournamentOpen(false);
      tournamentForm.reset();
      toast({
        title: "Tournament created",
        description: "The tournament has been created successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create tournament",
        description: error.message || "Failed to create tournament",
        variant: "destructive",
      });
    },
  });

  const updateTournament = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<AdminTournament> }) => {
      const response = await apiRequest("PATCH", `/api/tournaments/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      setEditingTournament(null);
      toast({
        title: "Tournament updated",
        description: "The tournament has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to update tournament",
        description: error.message || "Failed to update tournament",
        variant: "destructive",
      });
    },
  });

  const deleteTournament = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/tournaments/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      toast({
        title: "Tournament deleted",
        description: "The tournament has been deleted successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to delete tournament",
        description: error.message || "Failed to delete tournament",
        variant: "destructive",
      });
    },
  });

  const deleteUser = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/admin/users/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({
        title: "User deleted",
        description: "The user has been deleted successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to delete user",
        description: error.message || "Failed to delete user",
        variant: "destructive",
      });
    },
  });

  const deleteChatMessage = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/chat/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat"] });
      toast({
        title: "Message deleted",
        description: "The message has been deleted successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to delete message",
        description: error.message || "Failed to delete message",
        variant: "destructive",
      });
    },
  });

  const onCreateTournament = (data: z.infer<typeof tournamentFormSchema>) => {
    createTournament.mutate(data);
  };

  const handleEditTournament = (tournament: AdminTournament) => {
    setEditingTournament(tournament);
    tournamentForm.reset({
      name: tournament.name,
      description: tournament.description,
      game: tournament.game,
      maxParticipants: tournament.maxParticipants,
      prize: tournament.prize,
      date: format(new Date(tournament.date), 'yyyy-MM-dd\'T\'HH:mm'),
    });
  };

  const onUpdateTournament = (data: z.infer<typeof tournamentFormSchema>) => {
    if (editingTournament) {
      updateTournament.mutate({
        id: editingTournament.id,
        data: {
          ...data,
          date: new Date(data.date).toISOString(),
        },
      });
    }
  };

  if (!authData?.user?.isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-heading text-primary mb-4" data-testid="text-page-title">
            Admin Dashboard
          </h1>
          <p className="text-lg text-muted-foreground">
            Manage your cookie empire!
          </p>
        </div>

        <div className="max-w-6xl mx-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card data-testid="card-stat-users">
              <CardContent className="p-6 text-center">
                <Users className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-primary" data-testid="text-stat-total-users">
                  {stats.totalUsers}
                </div>
                <div className="text-muted-foreground">Total Users</div>
              </CardContent>
            </Card>
            <Card data-testid="card-stat-tournaments">
              <CardContent className="p-6 text-center">
                <Trophy className="h-8 w-8 text-accent mx-auto mb-2" />
                <div className="text-2xl font-bold text-accent" data-testid="text-stat-active-tournaments">
                  {stats.activeTournaments}
                </div>
                <div className="text-muted-foreground">Active Tournaments</div>
              </CardContent>
            </Card>
            <Card data-testid="card-stat-prizes">
              <CardContent className="p-6 text-center">
                <DollarSign className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-primary" data-testid="text-stat-total-prizes">
                  {stats.totalPrizes}
                </div>
                <div className="text-muted-foreground">Total Prizes</div>
              </CardContent>
            </Card>
            <Card data-testid="card-stat-messages">
              <CardContent className="p-6 text-center">
                <MessageCircle className="h-8 w-8 text-accent mx-auto mb-2" />
                <div className="text-2xl font-bold text-accent" data-testid="text-stat-chat-messages">
                  {stats.chatMessages}
                </div>
                <div className="text-muted-foreground">Chat Messages</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Tournament Management */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Tournament Management</CardTitle>
                  <Dialog open={isCreateTournamentOpen} onOpenChange={setIsCreateTournamentOpen}>
                    <DialogTrigger asChild>
                      <Button 
                        className="gradient-primary text-primary-foreground"
                        data-testid="button-create-tournament"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Tournament
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                      <DialogHeader>
                        <DialogTitle>Create Tournament</DialogTitle>
                      </DialogHeader>
                      <Form {...tournamentForm}>
                        <form 
                          onSubmit={tournamentForm.handleSubmit(onCreateTournament)} 
                          className="space-y-4"
                          data-testid="form-create-tournament"
                        >
                          <FormField
                            control={tournamentForm.control}
                            name="name"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Tournament Name</FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter tournament name" {...field} data-testid="input-tournament-name" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={tournamentForm.control}
                            name="description"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Description</FormLabel>
                                <FormControl>
                                  <Textarea placeholder="Enter tournament description" {...field} data-testid="input-tournament-description" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={tournamentForm.control}
                            name="game"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Game</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger data-testid="select-tournament-game">
                                      <SelectValue placeholder="Select game" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="CS2">CS2</SelectItem>
                                    <SelectItem value="Valorant">Valorant</SelectItem>
                                    <SelectItem value="LoL">League of Legends</SelectItem>
                                    <SelectItem value="Dota 2">Dota 2</SelectItem>
                                    <SelectItem value="Rocket League">Rocket League</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={tournamentForm.control}
                            name="maxParticipants"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Max Participants</FormLabel>
                                <FormControl>
                                  <Input 
                                    type="number" 
                                    placeholder="Enter max participants" 
                                    {...field}
                                    onChange={e => field.onChange(parseInt(e.target.value))}
                                    data-testid="input-tournament-max-participants"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={tournamentForm.control}
                            name="prize"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Prize</FormLabel>
                                <FormControl>
                                  <Input placeholder="e.g., $500" {...field} data-testid="input-tournament-prize" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={tournamentForm.control}
                            name="date"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Date & Time</FormLabel>
                                <FormControl>
                                  <Input type="datetime-local" {...field} data-testid="input-tournament-date" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <div className="flex justify-end space-x-2">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setIsCreateTournamentOpen(false)}
                              data-testid="button-cancel-create-tournament"
                            >
                              Cancel
                            </Button>
                            <Button 
                              type="submit" 
                              disabled={createTournament.isPending}
                              className="gradient-primary text-primary-foreground"
                              data-testid="button-submit-create-tournament"
                            >
                              {createTournament.isPending ? "Creating..." : "Create Tournament"}
                            </Button>
                          </div>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {tournamentsLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-background rounded-lg">
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-4 w-48" />
                          <Skeleton className="h-3 w-32" />
                        </div>
                        <div className="flex space-x-2">
                          <Skeleton className="h-8 w-8" />
                          <Skeleton className="h-8 w-8" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : tournaments && tournaments.length > 0 ? (
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {tournaments.map((tournament) => (
                      <div 
                        key={tournament.id}
                        className="flex items-center justify-between p-3 bg-background rounded-lg"
                        data-testid={`tournament-item-${tournament.id}`}
                      >
                        <div className="flex-1">
                          <div className="font-medium text-foreground" data-testid={`text-tournament-name-${tournament.name}`}>
                            {tournament.name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            <Badge variant="outline" className="mr-2">
                              {tournament.game}
                            </Badge>
                            <span data-testid={`text-tournament-participants-${tournament.participantCount}`}>
                              {tournament.participantCount}/{tournament.maxParticipants} players
                            </span>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Dialog 
                            open={editingTournament?.id === tournament.id} 
                            onOpenChange={(open) => !open && setEditingTournament(null)}
                          >
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditTournament(tournament)}
                                data-testid={`button-edit-tournament-${tournament.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[500px]">
                              <DialogHeader>
                                <DialogTitle>Edit Tournament</DialogTitle>
                              </DialogHeader>
                              <Form {...tournamentForm}>
                                <form 
                                  onSubmit={tournamentForm.handleSubmit(onUpdateTournament)} 
                                  className="space-y-4"
                                  data-testid="form-edit-tournament"
                                >
                                  {/* Same form fields as create tournament */}
                                  <FormField
                                    control={tournamentForm.control}
                                    name="name"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Tournament Name</FormLabel>
                                        <FormControl>
                                          <Input placeholder="Enter tournament name" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                  <FormField
                                    control={tournamentForm.control}
                                    name="status"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Status</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={tournament.status}>
                                          <FormControl>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Select status" />
                                            </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                            <SelectItem value="registration">Registration Open</SelectItem>
                                            <SelectItem value="in-progress">In Progress</SelectItem>
                                            <SelectItem value="completed">Completed</SelectItem>
                                          </SelectContent>
                                        </Select>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                  <div className="flex justify-end space-x-2">
                                    <Button
                                      type="button"
                                      variant="outline"
                                      onClick={() => setEditingTournament(null)}
                                    >
                                      Cancel
                                    </Button>
                                    <Button 
                                      type="submit" 
                                      disabled={updateTournament.isPending}
                                      className="gradient-primary text-primary-foreground"
                                    >
                                      {updateTournament.isPending ? "Updating..." : "Update Tournament"}
                                    </Button>
                                  </div>
                                </form>
                              </Form>
                            </DialogContent>
                          </Dialog>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="destructive"
                                size="sm"
                                data-testid={`button-delete-tournament-${tournament.id}`}
                              >
                                <Trash className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Tournament</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete "{tournament.name}"? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteTournament.mutate(tournament.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  data-testid={`button-confirm-delete-tournament-${tournament.id}`}
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-4" data-testid="text-no-tournaments">
                    No tournaments created yet
                  </p>
                )}
              </CardContent>
            </Card>

            {/* User Management */}
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
              </CardHeader>
              <CardContent>
                {usersLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-background rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Skeleton className="h-8 w-8 rounded-full" />
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-24" />
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Skeleton className="h-8 w-8" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : users && users.length > 0 ? (
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {users.slice(0, 10).map((user) => (
                      <div 
                        key={user.id}
                        className="flex items-center justify-between p-3 bg-background rounded-lg"
                        data-testid={`user-item-${user.username}`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-accent to-primary rounded-full flex items-center justify-center text-primary-foreground text-sm font-bold">
                            {user.username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium text-foreground flex items-center gap-2">
                              <span data-testid={`text-username-${user.username}`}>{user.username}</span>
                              {user.isAdmin && (
                                <Badge variant="secondary" className="text-xs">Admin</Badge>
                              )}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              <span data-testid={`text-user-country-${user.country}`}>{user.country}</span>
                              {" • "}
                              <span data-testid={`text-user-points-${user.points}`}>{user.points} points</span>
                            </div>
                          </div>
                        </div>
                        {!user.isAdmin && (
                          <div className="flex space-x-2">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  data-testid={`button-delete-user-${user.id}`}
                                >
                                  <Ban className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete User</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete user "{user.username}"? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => deleteUser.mutate(user.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    data-testid={`button-confirm-delete-user-${user.id}`}
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-4" data-testid="text-no-users">
                    No users found
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Chat Moderation */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Chat Moderation</CardTitle>
            </CardHeader>
            <CardContent>
              {chatLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-background rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Skeleton className="h-6 w-6 rounded-full" />
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-4 w-48" />
                          <Skeleton className="h-3 w-32" />
                        </div>
                      </div>
                      <Skeleton className="h-8 w-8" />
                    </div>
                  ))}
                </div>
              ) : chatMessages && chatMessages.length > 0 ? (
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {chatMessages.slice(-20).reverse().map((message) => (
                    <div 
                      key={message.id}
                      className="flex items-center justify-between p-3 bg-background rounded-lg"
                      data-testid={`chat-message-${message.id}`}
                    >
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="w-6 h-6 bg-gradient-to-br from-secondary to-muted rounded-full flex items-center justify-center text-secondary-foreground text-xs font-bold">
                          {message.user?.username?.charAt(0).toUpperCase() || "?"}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-medium text-foreground text-sm" data-testid={`text-message-username-${message.user?.username}`}>
                              {message.user?.username || "Unknown"}:
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(message.createdAt), 'HH:mm')}
                            </span>
                          </div>
                          <span className="text-muted-foreground text-sm break-words" data-testid={`text-message-content-${message.content}`}>
                            {message.content}
                          </span>
                        </div>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="destructive"
                            size="sm"
                            data-testid={`button-delete-message-${message.id}`}
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Message</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete this message? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteChatMessage.mutate(message.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              data-testid={`button-confirm-delete-message-${message.id}`}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-4" data-testid="text-no-messages">
                  No chat messages yet
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
