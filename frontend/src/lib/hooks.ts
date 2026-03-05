/**
 * LeadLens — React Query Hooks.
 *
 * Shared data-fetching hooks for all pages. Uses TanStack Query v5.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from './api';

// ---- Types ----

export interface LeadTableRow {
    id: string;
    instagram_user_id: number;
    username: string;
    full_name: string | null;
    profile_pic_url: string | null;
    follower_count: number | null;
    email_from_bio: string | null;
    phone_from_bio: string | null;
    country: string | null;
    content_niche: string | null;
    engagement_rate: number | null;
    lead_score: number;
    lead_status: string;
    data_completeness: number;
    created_at: string;
    tags: { id: string; name: string; color: string }[];
}

export interface LeadDetail extends LeadTableRow {
    bio: string | null;
    external_url: string | null;
    is_verified: boolean;
    is_private: boolean;
    is_business: boolean;
    account_category: string | null;
    following_count: number | null;
    media_count: number | null;
    whatsapp_link: string | null;
    city: string | null;
    bio_language: string | null;
    avg_likes: number | null;
    avg_comments: number | null;
    data_source: string | null;
    first_collected_at: string | null;
    last_enriched_at: string | null;
    lists: { id: string; name: string; color: string }[];
}

export interface LeadsResponse {
    success: boolean;
    data: LeadTableRow[];
    total: number;
    page: number;
    per_page: number;
    pages: number;
}

export interface DashboardStats {
    total_leads: number;
    today_leads: number;
    leads_with_email: number;
    leads_with_phone: number;
    avg_lead_score: number;
    email_percentage: number;
    phone_percentage: number;
}

export interface DashboardCharts {
    by_country: { name: string; count: number }[];
    by_niche: { name: string; count: number }[];
    by_status: { name: string; count: number }[];
    over_time: { date: string; count: number }[];
    score_distribution: { name: string; count: number }[];
}

export interface LeadList {
    id: string;
    name: string;
    description: string | null;
    color: string;
    is_smart: boolean;
    lead_count: number;
    created_at: string;
    updated_at: string;
}

export interface Tag {
    id: string;
    name: string;
    color: string;
}

// ---- Instagram Account Hooks ----

export interface InstagramAccount {
    id: string;
    user_id: string;
    ig_username: string;
    is_active: boolean;
    daily_action_limit: number;
    actions_today: number;
    last_action_reset: string | null;
    last_login_at: string | null;
    last_challenge_at: string | null;
    status: string;
    notes: string | null;
    created_at: string;
    updated_at: string;
}

export function useInstagramAccounts() {
    return useQuery<InstagramAccount[]>({
        queryKey: ['instagram-accounts'],
        queryFn: async () => {
            const res = await api.get('/instagram/');
            return res.data;
        },
    });
}

export function useCreateInstagramAccount() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: { ig_username: string; ig_password: string }) => {
            const res = await api.post('/instagram/', data);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['instagram-accounts'] });
        },
    });
}

export function useDeleteInstagramAccount() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            await api.delete(`/instagram/${id}/`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['instagram-accounts'] });
        },
    });
}

// ---- Discovery Hooks ----

export interface DiscoveryLeadResult {
    id: string;
    username: string;
    full_name?: string;
    bio?: string;
    follower_count?: number;
    following_count?: number;
    is_verified: boolean;
    is_business: boolean;
    profile_pic_url?: string;
    email_from_bio?: string;
    phone_from_bio?: string;
}

export interface DiscoveryRunResponse {
    leads_found: number;
    leads_new: number;
    leads_updated: number;
    leads: DiscoveryLeadResult[];
}

export function useRunDiscovery() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: { method: string; query: string; max_results?: number; ig_account_id?: string }) => {
            const res = await api.post('/discovery/run/', data);
            return res.data as DiscoveryRunResponse;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['leads'] });
        },
    });
}

// ---- Lead Hooks ----

export interface LeadFilters {
    page?: number;
    per_page?: number;
    search?: string;
    status?: string;
    country?: string;
    city?: string;
    content_niche?: string;
    has_email?: boolean;
    has_phone?: boolean;
    min_score?: number;
    max_score?: number;
    min_followers?: number;
    max_followers?: number;
    tag_ids?: string;
    list_id?: string;
    sort_by?: string;
    sort_order?: string;
}

export function useLeads(filters: LeadFilters = {}) {
    return useQuery<LeadsResponse>({
        queryKey: ['leads', filters],
        queryFn: async () => {
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    params.set(key, String(value));
                }
            });
            const res = await api.get(`/leads?${params.toString()}`);
            return res.data;
        },
    });
}

export function useLead(leadId: string | null) {
    return useQuery<{ success: boolean; data: LeadDetail }>({
        queryKey: ['lead', leadId],
        queryFn: async () => {
            const res = await api.get(`/leads/${leadId}`);
            return res.data;
        },
        enabled: !!leadId,
    });
}

export function useCreateLead() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: Record<string, unknown>) => {
            const res = await api.post('/leads', data);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['leads'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useUpdateLead() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
            const res = await api.patch(`/leads/${id}`, data);
            return res.data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['leads'] });
            queryClient.invalidateQueries({ queryKey: ['lead', variables.id] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useDeleteLead() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            const res = await api.delete(`/leads/${id}`);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['leads'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

// ---- Dashboard Hooks ----

export function useDashboardStats() {
    return useQuery<{ success: boolean; data: DashboardStats }>({
        queryKey: ['dashboard', 'stats'],
        queryFn: async () => {
            const res = await api.get('/dashboard/stats');
            return res.data;
        },
    });
}

export function useDashboardCharts() {
    return useQuery<{ success: boolean; data: DashboardCharts }>({
        queryKey: ['dashboard', 'charts'],
        queryFn: async () => {
            const res = await api.get('/dashboard/charts');
            return res.data;
        },
    });
}

export function useDashboardRecent() {
    return useQuery<{ success: boolean; data: Array<{ type: string; message: string; username: string; lead_id: string; timestamp: string }> }>({
        queryKey: ['dashboard', 'recent'],
        queryFn: async () => {
            const res = await api.get('/dashboard/recent');
            return res.data;
        },
    });
}

// ---- List Hooks ----

export function useLists() {
    return useQuery<{ success: boolean; data: LeadList[] }>({
        queryKey: ['lists'],
        queryFn: async () => {
            const res = await api.get('/lists');
            return res.data;
        },
    });
}

export function useCreateList() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: { name: string; description?: string; color?: string }) => {
            const res = await api.post('/lists', data);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['lists'] });
        },
    });
}

export function useDeleteList() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            const res = await api.delete(`/lists/${id}`);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['lists'] });
        },
    });
}

// ---- Tag Hooks ----

export function useTags() {
    return useQuery<{ success: boolean; data: Tag[] }>({
        queryKey: ['tags'],
        queryFn: async () => {
            const res = await api.get('/tags');
            return res.data;
        },
    });
}

export function useCreateTag() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: { name: string; color?: string }) => {
            const res = await api.post('/tags', data);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tags'] });
        },
    });
}
