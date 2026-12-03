
import { supabase } from "./supabase-config.js";

// Get the currently logged-in user
export async function getCurrentUser() {
    const { data, error } = await supabase.auth.getUser();

    if (error) throw error;
    return data.user;
}

// Save a generated quiz
export async function saveGeneratedQuiz(title, questions, sourceName = "") {
    const user = await getCurrentUser();

    if (!user) throw new Error("Please log in first.");

    const { data, error } = await supabase
        .from("quizzes")
        .insert({
            user_id: user.id,
            title,
            source_name: sourceName,
            questions
        })
        .select()
        .single();

    if (error) throw error;
    return data;
}

// Get all saved quizzes
export async function getQuizHistory() {
    const user = await getCurrentUser();
    if (!user) return [];

    const { data, error } = await supabase
        .from("quizzes")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (error) throw error;
    return data;
}

// Get one saved quiz
export async function getQuizById(quizId) {
    const user = await getCurrentUser();
    if (!user) throw new Error("Please log in first.");

    const { data, error } = await supabase
        .from("quizzes")
        .select("*")
        .eq("id", quizId)
        .eq("user_id", user.id)
        .single();

    if (error) throw error;
    return data;
}

// Save a quiz attempt and score
export async function saveQuizAttempt(
    quizId,
    score,
    totalQuestions,
    answers = []
) {
    const user = await getCurrentUser();

    if (!user) throw new Error("Please log in first.");

    const percentage = totalQuestions > 0
        ? Number(((score / totalQuestions) * 100).toFixed(2))
        : 0;

    const { data, error } = await supabase
        .from("quiz_attempts")
        .insert({
            user_id: user.id,
            quiz_id: quizId || null,
            score,
            total_questions: totalQuestions,
            percentage,
            answers
        })
        .select()
        .single();

    if (error) throw error;
    return data;
}

// Get all quiz attempts
export async function getQuizAttempts() {
    const user = await getCurrentUser();
    if (!user) return [];

    const { data, error } = await supabase
        .from("quiz_attempts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (error) throw error;
    return data;
}

// Calculate performance statistics
export async function getPerformanceStats() {
    const attempts = await getQuizAttempts();

    if (attempts.length === 0) {
        return {
            totalAttempts: 0,
            averageScore: 0,
            bestScore: 0,
            attempts: []
        };
    }

    const percentages = attempts.map(a => Number(a.percentage || 0));

    const averageScore = percentages.reduce((sum, value) => sum + value, 0)
        / percentages.length;

    return {
        totalAttempts: attempts.length,
        averageScore: Number(averageScore.toFixed(1)),
        bestScore: Math.max(...percentages),
        attempts
    };
}

// Get profile information
export async function getUserProfile() {
    const user = await getCurrentUser();
    if (!user) throw new Error("Please log in first.");

    const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

    if (error) throw error;

    return {
        ...data,
        email: user.email
    };
}

// Update profile name
export async function updateUserProfile(fullName) {
    const user = await getCurrentUser();
    if (!user) throw new Error("Please log in first.");

    const cleanName = fullName.trim();

    if (!cleanName) {
        throw new Error("Name cannot be empty.");
    }

    const { error: profileError } = await supabase
        .from("profiles")
        .update({ full_name: cleanName })
        .eq("id", user.id);

    if (profileError) throw profileError;

    const { error: authError } = await supabase.auth.updateUser({
        data: { full_name: cleanName }
    });

    if (authError) throw authError;

    return true;
}

// Save a generated flashcard set
export async function saveFlashcardSet(
    title,
    cards,
    sourceName = ""
) {
    const user = await getCurrentUser();

    if (!user) throw new Error("Please log in first.");

    const { data, error } = await supabase
        .from("flashcard_sets")
        .insert({
            user_id: user.id,
            title,
            source_name: sourceName,
            cards
        })
        .select()
        .single();

    if (error) throw error;
    return data;
}

// Get flashcard history
export async function getFlashcardHistory() {
    const user = await getCurrentUser();
    if (!user) return [];

    const { data, error } = await supabase
        .from("flashcard_sets")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (error) throw error;
    return data;
}

// Get one saved flashcard set
export async function getFlashcardSetById(setId) {
    const user = await getCurrentUser();
    if (!user) throw new Error("Please log in first.");

    const { data, error } = await supabase
        .from("flashcard_sets")
        .select("*")
        .eq("id", setId)
        .eq("user_id", user.id)
        .single();

    if (error) throw error;
    return data;
}

