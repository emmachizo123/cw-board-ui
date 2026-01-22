import React, { useMemo } from "react";

/**
 * List Participants page (router-based)
 */
export default function ListParticipantsPage({
  ui,
  busy,
  focus,
  result,

  lockReason,
  listParticipants,

  // router nav
  go, // ✅ required: go("/consultant/...")

  renderFlowBar,

  tableWrapStyle,
  tdStyle,
}) {
  const { Card, Badge } = ui || {};

  // guards
  const missing = [];
  if (!ui?.Card) missing.push("ui.Card");
  if (!ui?.Badge) missing.push("ui.Badge");
  if (typeof renderFlowBar !== "function") missing.push("renderFlowBar (function)");
  if (typeof tableWrapStyle !== "function") missing.push("tableWrapStyle (function)");
  if (typeof tdStyle !== "function") missing.push("tdStyle (function)");
  if (typeof lockReason !== "function") missing.push("lockReason (function)");
  if (typeof listParticipants !== "function") missing.push("listParticipants (function)");
  if (typeof go !== "function") missing.push("go (function)");

  if (missing.length) {
    return (
      <div style={{ padding: 16, border: "1px solid #FECACA", background: "#FEF2F2", borderRadius: 12 }}>
        <div style={{ fontWeight: 900, color: "#991B1B" }}>ListParticipantsPage: Missing props</div>
        <div style={{ marginTop: 8, color: "#991B1B", fontFamily: "monospace", fontSize: 12 }}>
          {missing.join(", ")}
        </div>
      </div>
    );
  }

  // Only trust counts when the last action was list_participants
  const isList = result?.action === "list_participants";
  const items = isList ? result?.data?.items || [] : [];
  const total = isList ? (result?.data?.count ?? items.length ?? 0) : 0;

  const respondedCount = useMemo(() => {
    if (!isList) return 0;
    return items.filter((x) => String(x.status || "").toLowerCase() === "responded").length;
  }, [isList, items]);

  const invitedCount = useMemo(() => {
    if (!isList) return 0;
    return items.filter((x) => String(x.status || "").toLowerCase() === "invited").length;
  }, [isList, items]);

  // Locks
  const reasonParticipants = lockReason("participants"); // needs eval
  const reasonListQuestions = lockReason("list_questions"); // needs eval + questionnaire
  const reasonAiQuestions = lockReason("ai_questions"); // needs eval + questionnaire

  // routes (adjust if your paths differ)
  const ROUTES = {
    questions: "/consultant/questions",
    genAI: "/consultant/questions/generate",
    evaluations: "/consultant/evaluations",
  };

  return (
    <Card
      title="Participants"
      subtitle="View participants and response status for the evaluation."
      right={<Badge tone="blue">Consultant</Badge>}
    >
      {focus}

      {renderFlowBar({
        left: [
          {
            key: "refresh",
            label: busy ? "Loading..." : "Refresh List",
            onClick: listParticipants,
            disabled: busy || !!reasonParticipants,
            title: reasonParticipants || "Load latest participants",
            variant: "primary",
          },
        ],
        meta: isList ? (
          <>
            <Badge tone="gray">Total: {total}</Badge>
            <Badge tone="green">Responded: {respondedCount}</Badge>
            <Badge tone="amber">Invited: {invitedCount}</Badge>
          </>
        ) : (
          <Badge tone="gray">
            {reasonParticipants ? reasonParticipants : "Click Refresh List to load participants"}
          </Badge>
        ),
        right: [
          {
            key: "qs",
            label: "Next: View Questions →",
            onClick: () => go(ROUTES.questions),
            disabled: busy || !!reasonListQuestions,
            title: reasonListQuestions || "View questions for this questionnaire",
            variant: "secondary",
          },
          {
            key: "ai",
            label: "Generate Questions (AI) →",
            onClick: () => go(ROUTES.genAI),
            disabled: busy || !!reasonAiQuestions,
            title: reasonAiQuestions || "Generate draft questions from a source file",
            variant: "highlight",
          },
          {
            key: "back",
            label: "Back to Evaluations →",
            onClick: () => go(ROUTES.evaluations),
            disabled: busy,
            title: "Back to evaluations list",
            variant: "soft",
          },
        ],
      })}

      {isList ? (
        <div style={{ marginTop: 14 }}>
          <div style={tableWrapStyle()}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead style={{ background: "#F8FAFC" }}>
                <tr>
                  {["Name", "Email", "Role", "Status", "Invited At", "Responded At"].map((h) => (
                    <th
                      key={h}
                      style={{
                        textAlign: "left",
                        padding: "10px 12px",
                        borderBottom: "1px solid #E5E7EB",
                        color: "#0F172A",
                        fontWeight: 800,
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p.participant_id} style={{ borderBottom: "1px solid #F1F5F9" }}>
                    <td style={tdStyle()}>{p.full_name || "—"}</td>
                    <td style={tdStyle()}>{p.email}</td>
                    <td style={tdStyle()}>{p.role || "—"}</td>
                    <td style={tdStyle()}>
                      <span
                        style={{
                          padding: "3px 8px",
                          borderRadius: 999,
                          fontWeight: 800,
                          fontSize: 12,
                          border: "1px solid #E5E7EB",
                          background:
                            String(p.status).toLowerCase() === "responded" ? "#E8FFF3" : "#FFF7ED",
                          color:
                            String(p.status).toLowerCase() === "responded" ? "#065F46" : "#92400E",
                        }}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td style={tdStyle()}>{p.invited_at || "—"}</td>
                    <td style={tdStyle()}>{p.responded_at || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div style={{ marginTop: 12, color: "#64748B", fontSize: 13 }}>
          {reasonParticipants ? (
            <>
              <b>Locked:</b> {reasonParticipants}
            </>
          ) : (
            <>
              Click <b>Refresh List</b> to load participants.
            </>
          )}
        </div>
      )}
    </Card>
  );
}
