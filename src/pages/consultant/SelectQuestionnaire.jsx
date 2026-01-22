import React, { useMemo } from "react";

/**
 * Select Questionnaire page (router version)
 */
export default function SelectQuestionnairePage({
  ui,

  // state
  busy,
  focus,
  evalId,
  selectedTemplate,
  selectedVersion,
  questionnaireSavedForEvalId,
  questionnaireSavedAt,

  // setters
  setSelectedTemplate,
  setSelectedVersion,

  // router nav
  go,

  // helpers
  lockReason,

  // ui helpers/styles
  inputStyle,
  renderFlowBar,
}) {
  const { Card, Badge, Field } = ui;

  // Locks
  const reasonEval = useMemo(() => lockReason("evaluation"), [lockReason]); // needs eval
  const reasonQuestionnaire = useMemo(() => lockReason("questionnaire"), [lockReason]); // needs eval + template/version
  const reasonListQuestions = useMemo(() => lockReason("list_questions"), [lockReason]);

  const disabledEvalOnly = busy || !!reasonEval;

  const canInvite = !busy && !reasonEval; // invite needs only eval
  const canProceedToQuestions = !busy && !reasonQuestionnaire; // questions need questionnaire

  // Saved cue (persisted questionnaire/instrument)
  const savedForThisEval = useMemo(() => {
    return String(questionnaireSavedForEvalId || "").trim() === String(evalId || "").trim();
  }, [questionnaireSavedForEvalId, evalId]);

  return (
    <Card
      title="Select Questionnaire"
      subtitle="Set the questionnaire (template + version) for this evaluation. All question actions use it."
      right={<Badge tone="blue">Consultant</Badge>}
    >
      {focus}

      <div style={{ marginTop: 12, color: "#64748B", fontSize: 13 }}>
        Tip: when you change the Evaluation ID, the questionnaire auto-loads from the backend.
      </div>

      {/* Current selection */}
      <div style={{ marginTop: 10, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <Badge tone="gray">Evaluation: {String(evalId || "—")}</Badge>

        <Badge tone="gray">
          Selected: {String(selectedTemplate || "—")} v{String(selectedVersion || "—")}
        </Badge>

        {savedForThisEval ? (
          <Badge tone="green">
            ✓ Questionnaire saved for this evaluation
            {questionnaireSavedAt ? ` • ${questionnaireSavedAt}` : ""}
          </Badge>
        ) : null}

        {reasonEval ? <Badge tone="amber">{reasonEval}</Badge> : null}
        {!reasonEval && reasonQuestionnaire ? <Badge tone="amber">{reasonQuestionnaire}</Badge> : null}
      </div>

      {/* Inputs */}
      <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Template">
          <input
            value={selectedTemplate || ""}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            style={inputStyle()}
            disabled={disabledEvalOnly}
            placeholder="e.g., DEFAULT"
          />
        </Field>

        <Field label="Version">
          <input
            value={selectedVersion || ""}
            onChange={(e) => setSelectedVersion(e.target.value)}
            style={inputStyle()}
            disabled={disabledEvalOnly}
            placeholder="e.g., 1"
          />
        </Field>
      </div>

      {/* Flow / navigation */}
      {renderFlowBar({
        left: [
          {
            key: "invite",
            label: "Invite Participants →",
            onClick: () => go("/consultant/participants/invite"),
            disabled: !canInvite,
            variant: "secondary",
            title: reasonEval || "Invite board members/directors",
          },
          {
            key: "edit_questions",
            label: "Continue: Add / Edit Questions →",
            onClick: () => go("/consultant/questions/edit"),
            disabled: !canProceedToQuestions,
            variant: "primary",
            title: reasonQuestionnaire || "Proceed to question authoring",
          },
        ],
        meta: (
          <span style={{ fontSize: 13, color: "#64748B" }}>
            {reasonEval ? (
              <>
                <b style={{ color: "#92400E" }}>Locked:</b> {reasonEval}
              </>
            ) : reasonQuestionnaire ? (
              <>
                <b style={{ color: "#92400E" }}>Next step locked:</b> {reasonQuestionnaire}
              </>
            ) : (
              <>Next: Add/Edit questions → (Optional) Seed demo → Generate report</>
            )}
          </span>
        ),
        right: [
          {
            key: "view_questions",
            label: "View Questions →",
            onClick: () => go("/consultant/questions"),
            disabled: busy || !!reasonListQuestions,
            variant: "soft",
            title: reasonListQuestions || "View questions for this questionnaire",
          },
          {
            key: "back",
            label: "Back to Evaluations →",
            onClick: () => go("/consultant/evaluations"),
            disabled: busy,
            variant: "soft",
          },
        ],
        marginTop: 14,
      })}
    </Card>
  );
}
