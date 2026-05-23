import RemoteApiService from "./remoteApiService";
import { Article, Comment, BreakingNewsItem, User } from "../types";

/**
 * Service class for handling all API/database operations
 * This service acts as a facade that uses RemoteApiService (Supabase/localStorage)
 * to maintain compatibility with existing code
 */
class ApiService {
  /**
   * Fetch all articles from storage
   */
  async fetchArticles(): Promise<Article[]> {
    return RemoteApiService.fetchArticles();
  }

  /**
   * Insert a new article
   */
  async insertArticle(article: Omit<Article, "id">): Promise<Article | null> {
    return RemoteApiService.insertArticle(article);
  }

  /**
   * Update an existing article
   */
  async updateArticle(
    id: string,
    article: Partial<Article>,
  ): Promise<Article | null> {
    return RemoteApiService.updateArticle(id, article);
  }

  /**
   * Delete an article by ID
   */
  async deleteArticle(id: string): Promise<boolean> {
    return RemoteApiService.deleteArticle(id);
  }

  /**
   * Fetch comments for an article or all comments
   */
  async fetchComments(articleId?: string): Promise<Comment[]> {
    return RemoteApiService.fetchComments(articleId);
  }

  /**
   * Insert a new comment
   */
  async insertComment(
    comment: Omit<Comment, "id" | "timestamp">,
  ): Promise<Comment | null> {
    return RemoteApiService.insertComment(comment);
  }

  /**
   * Delete a comment by ID
   */
  async deleteComment(id: string): Promise<boolean> {
    return RemoteApiService.deleteComment(id);
  }

  /**
   * Add a reaction to a comment
   */
  async addReaction(id: string, reaction: string): Promise<boolean> {
    return RemoteApiService.addReaction(id, reaction);
  }

  /**
   * Fetch breaking news items
   */
  async fetchBreakingNews(): Promise<BreakingNewsItem[]> {
    return RemoteApiService.fetchBreakingNews();
  }

  /**
   * Insert a new breaking news item
   */
  async insertBreakingNews(text: string): Promise<BreakingNewsItem | null> {
    return RemoteApiService.insertBreakingNews(text);
  }

  /**
   * Delete a breaking news item
   */
  async deleteBreakingNews(id: string): Promise<boolean> {
    return RemoteApiService.deleteBreakingNews(id);
  }

  /**
   * Fetch registered users
   */
  async fetchUsers(): Promise<User[]> {
    return RemoteApiService.fetchUsers();
  }
}

export default new ApiService();
