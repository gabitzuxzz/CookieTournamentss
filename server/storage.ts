import { type User, type InsertUser, type Tournament, type InsertTournament, type TournamentParticipant, type ChatMessage, type InsertChatMessage } from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  deleteUser(id: string): Promise<boolean>;

  // Tournament operations
  getTournament(id: string): Promise<Tournament | undefined>;
  getAllTournaments(): Promise<Tournament[]>;
  createTournament(tournament: InsertTournament): Promise<Tournament>;
  updateTournament(id: string, updates: Partial<Tournament>): Promise<Tournament | undefined>;
  deleteTournament(id: string): Promise<boolean>;

  // Tournament participants
  getTournamentParticipants(tournamentId: string): Promise<TournamentParticipant[]>;
  addTournamentParticipant(tournamentId: string, userId: string): Promise<TournamentParticipant>;
  removeTournamentParticipant(tournamentId: string, userId: string): Promise<boolean>;
  getUserTournaments(userId: string): Promise<Tournament[]>;

  // Chat operations
  getChatMessages(): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  deleteChatMessage(id: string): Promise<boolean>;

  // Auth operations
  verifyPassword(password: string, hashedPassword: string): Promise<boolean>;
  hashPassword(password: string): Promise<string>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private tournaments: Map<string, Tournament>;
  private tournamentParticipants: Map<string, TournamentParticipant>;
  private chatMessages: Map<string, ChatMessage>;

  constructor() {
    this.users = new Map();
    this.tournaments = new Map();
    this.tournamentParticipants = new Map();
    this.chatMessages = new Map();
    this.initializeData();
  }

  private async initializeData() {
    // Create admin user
    const adminPassword = await this.hashPassword("admin123");
    const adminUser: User = {
      id: randomUUID(),
      username: "admin",
      name: "Cookie Admin",
      country: "🍪 Cookie Land",
      discord: "cookieadmin#0001",
      password: adminPassword,
      isAdmin: true,
      points: 9999,
      createdAt: new Date(),
    };
    this.users.set(adminUser.id, adminUser);

    // Create sample tournaments
    const tournament1: Tournament = {
      id: randomUUID(),
      name: "Cookie Clash Championship",
      description: "Battle for the ultimate cookie supremacy in this intense CS2 tournament",
      game: "CS2",
      maxParticipants: 32,
      prize: "$500",
      date: new Date("2024-12-15T18:00:00Z"),
      status: "registration",
      bracket: null,
      createdAt: new Date(),
    };
    this.tournaments.set(tournament1.id, tournament1);

    const tournament2: Tournament = {
      id: randomUUID(),
      name: "Sweet Aim Masters",
      description: "Test your precision and teamwork in this Valorant championship",
      game: "Valorant",
      maxParticipants: 16,
      prize: "$750",
      date: new Date("2024-12-18T20:00:00Z"),
      status: "in-progress",
      bracket: null,
      createdAt: new Date(),
    };
    this.tournaments.set(tournament2.id, tournament2);

    const tournament3: Tournament = {
      id: randomUUID(),
      name: "Cookie Rift Rumble",
      description: "5v5 League of Legends tournament for the ultimate cookie champions",
      game: "LoL",
      maxParticipants: 10,
      prize: "$1000",
      date: new Date("2024-12-20T19:00:00Z"),
      status: "registration",
      bracket: null,
      createdAt: new Date(),
    };
    this.tournaments.set(tournament3.id, tournament3);
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await this.hashPassword(insertUser.password);
    const user: User = {
      ...insertUser,
      id: randomUUID(),
      password: hashedPassword,
      points: 0,
      isAdmin: false,
      createdAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values()).sort((a, b) => b.points - a.points);
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  async getTournament(id: string): Promise<Tournament | undefined> {
    return this.tournaments.get(id);
  }

  async getAllTournaments(): Promise<Tournament[]> {
    return Array.from(this.tournaments.values()).sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }

  async createTournament(insertTournament: InsertTournament): Promise<Tournament> {
    const tournament: Tournament = {
      ...insertTournament,
      id: randomUUID(),
      status: "registration",
      bracket: null,
      createdAt: new Date(),
    };
    this.tournaments.set(tournament.id, tournament);
    return tournament;
  }

  async updateTournament(id: string, updates: Partial<Tournament>): Promise<Tournament | undefined> {
    const tournament = this.tournaments.get(id);
    if (!tournament) return undefined;
    
    const updatedTournament = { ...tournament, ...updates };
    this.tournaments.set(id, updatedTournament);
    return updatedTournament;
  }

  async deleteTournament(id: string): Promise<boolean> {
    // Also remove all participants
    const participants = Array.from(this.tournamentParticipants.values())
      .filter(p => p.tournamentId === id);
    participants.forEach(p => this.tournamentParticipants.delete(p.id));
    
    return this.tournaments.delete(id);
  }

  async getTournamentParticipants(tournamentId: string): Promise<TournamentParticipant[]> {
    return Array.from(this.tournamentParticipants.values())
      .filter(p => p.tournamentId === tournamentId);
  }

  async addTournamentParticipant(tournamentId: string, userId: string): Promise<TournamentParticipant> {
    const participant: TournamentParticipant = {
      id: randomUUID(),
      tournamentId,
      userId,
      joinedAt: new Date(),
    };
    this.tournamentParticipants.set(participant.id, participant);
    return participant;
  }

  async removeTournamentParticipant(tournamentId: string, userId: string): Promise<boolean> {
    const participant = Array.from(this.tournamentParticipants.values())
      .find(p => p.tournamentId === tournamentId && p.userId === userId);
    
    if (participant) {
      return this.tournamentParticipants.delete(participant.id);
    }
    return false;
  }

  async getUserTournaments(userId: string): Promise<Tournament[]> {
    const userParticipations = Array.from(this.tournamentParticipants.values())
      .filter(p => p.userId === userId);
    
    const tournaments = userParticipations
      .map(p => this.tournaments.get(p.tournamentId))
      .filter(t => t !== undefined) as Tournament[];
    
    return tournaments;
  }

  async getChatMessages(): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const message: ChatMessage = {
      ...insertMessage,
      id: randomUUID(),
      createdAt: new Date(),
    };
    this.chatMessages.set(message.id, message);
    return message;
  }

  async deleteChatMessage(id: string): Promise<boolean> {
    return this.chatMessages.delete(id);
  }
}

export const storage = new MemStorage();
