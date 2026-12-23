"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/session";
import { actionError } from "@/lib/actionError";
import {
  validateUsername,
  validatePassword,
} from "@/lib/validations/validations";

export async function signUp(
  email: string,
  password: string,
  username: string,
) {
  // Check the data first and stop early if something is wrong
  if (!email || !password) {
    return { error: "Email and password required" };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters" };
  }

  // Usernames are always saved in lowercase and without spaces around
  const normalizedUsername = username.trim().toLowerCase();
  const usernameError = validateUsername(normalizedUsername);
  if (usernameError) return { error: usernameError };

  const supabase = await createClient();

  // rpc runs a function that lives in the database. We need it because
  // someone who isn't logged in yet can't read the profiles table
  const { data: taken, error: takenError } = await supabase.rpc(
    "username_taken",
    { name: normalizedUsername },
  );
  if (takenError)
    return {
      error: actionError(
        takenError,
        "Couldn't create your account. Try again.",
      ),
    };
  if (taken) return { error: "Username already taken", fields: ["username"] };

  // Create the account. A database trigger reads the username from options.data
  // and creates the profile, so we get both or neither
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { username: normalizedUsername } },
  });

  if (error) {
    return {
      error: error.message,
      fields: error.code === "user_already_exists" ? ["email"] : [],
    };
  }

  // With a session the user is already logged in. Without one,
  // they have to confirm their email first
  if (data.session) {
    redirect("/journals");
  }
  redirect("/login?notice=check-email");
}

export async function signIn(email: string, password: string) {
  if (!email || !password) {
    return { error: "Email and password required" };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    // Both fields, so we don't say which one is wrong
    if (error.code === "invalid_credentials") {
      return {
        error: "Incorrect email or password",
        fields: ["email", "password"],
      };
    }
    return { error: error.message };
  }

  redirect("/journals");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function changePassword(newPassword: string) {
  // Anyone can call a server action, so check there is a logged in user
  await requireUser();

  const validationError = validatePassword(newPassword);
  if (validationError) return { error: validationError };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  if (error) return { error: error.message };

  // Sign out every other device. This session stays open.
  await supabase.auth.signOut({ scope: "others" });

  return { error: null };
}
