"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SubmitEvent } from "react";

import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { SkeletonText } from "@/components/loading-skeleton";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "@/lib/api/client";
import { ApiError, isUnauthorized, unwrap } from "@/lib/api/errors";
import {
  useActiveTournaments,
  useTournamentTeams,
} from "@/lib/api/tournaments";

// Step two of team sign in: pick the team, enter its access code.
export function TeamLoginForm({ tournamentId }: { tournamentId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const teams = useTournamentTeams(tournamentId);
  const { data: tournaments } = useActiveTournaments();
  const tournament = tournaments?.find(({ id }) => id === tournamentId);

  const login = useMutation({
    mutationFn: (body: { team_id: string; access_code: string }) =>
      unwrap(api.POST("/v1/auth/team-login", { body })),
    onSuccess: () => {
      // Drop anything cached from a previous session, then go home.
      queryClient.clear();
      router.replace("/team");
    },
  });

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    login.mutate({
      team_id: String(form.get("team_id")),
      access_code: String(form.get("access_code")),
    });
  }

  function content() {
    if (teams.isError) {
      // 404 means the tournament is not running (or the link is wrong).
      return teams.error instanceof ApiError && teams.error.status < 500 ? (
        <EmptyState
          title="This tournament is not open for sign in"
          description="It may have finished, or the link may be wrong."
          action={<ChooseTournamentLink />}
        />
      ) : (
        <ErrorState onRetry={() => teams.refetch()} />
      );
    }
    if (!teams.data) return <SkeletonText />;
    if (teams.data.length === 0) {
      return (
        <EmptyState
          title="No teams yet"
          description="Ask a tournament official to add your team."
        />
      );
    }

    const items = teams.data.map(({ id, name }) => ({
      value: id,
      label: name,
    }));
    return (
      <Card>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="team">Team</Label>
              <Select id="team" name="team_id" items={items} required>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose your team" />
                </SelectTrigger>
                <SelectContent>
                  {items.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="access_code">Access code</Label>
              <Input
                id="access_code"
                name="access_code"
                type="password"
                autoComplete="current-password"
                required
              />
            </div>
            {login.isError ? (
              <p role="alert" className="text-danger text-sm">
                {isUnauthorized(login.error)
                  ? "That access code does not match this team."
                  : login.error.message}
              </p>
            ) : null}
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={login.isPending}
            >
              {login.isPending ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team sign in"
        description={tournament?.name ?? "Choose your team."}
      />
      {content()}
      <div className="text-muted-foreground space-y-2 text-center text-sm">
        {tournaments && tournaments.length > 1 ? (
          <p>
            Wrong tournament? <ChooseTournamentLink />
          </p>
        ) : null}
        <p>
          Signing in as an official?{" "}
          <Link href="/login" className="text-foreground underline">
            Official sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

function ChooseTournamentLink() {
  return (
    <Link href="/team/login" className="text-foreground underline">
      Choose a tournament
    </Link>
  );
}
