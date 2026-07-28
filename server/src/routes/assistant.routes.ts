import {
  Router
} from "express";

import {
  loadWorkforceDataset
} from "../services/workforce.service.js";

import {
  filterActivities
} from "../services/analytics.service.js";

import {
  buildAssistantContext
} from "../services/assistant-context.service.js";

import {
  buildEvidence
} from "../services/evidence.service.js";

import {
  generateGroundedAnswer
} from "../services/ai.service.js";

import type {
  AssistantRequest
} from "../types/assistant.types.js";

const router =
  Router();

router.post(
  "/chat",
  async (req, res) => {
    try {
      const body =
        req.body as AssistantRequest;

      if (
        !body.message ||
        typeof body.message !==
          "string"
      ) {
        return res.status(400).json({
          message:
            "A message is required."
        });
      }

      const data =
        loadWorkforceDataset();

      const filters =
        body.filters ?? {};

      const activities =
        filterActivities(
          data.activities,
          filters
        );

      const context =
        buildAssistantContext(
          activities,
          data.activities,
          data.employees
        );

      const evidence =
        buildEvidence(
          context
        );

      const result =
        await generateGroundedAnswer({
          question:
            body.message,

          history:
            body.history ?? [],

          context: {
            activeFilters: {
              department:
                filters.department ??
                null,

              taskCategory:
                filters.taskCategory ??
                null
            },

            analytics:
              context,

            evidence
          }
        });

      const evidenceMap =
        new Map(
          evidence.map(item => [
            item.id,
            item
          ])
        );

      const usedEvidence =
        result.usedEvidenceIds
          .map(
            id =>
              evidenceMap.get(id)
          )
          .filter(
            (
              item
            ): item is NonNullable<
              typeof item
            > =>
              Boolean(item)
          );

      return res.json({
        answer:
          result.answer,

        evidence:
          usedEvidence,

        filters: {
          department:
            filters.department ??
            null,

          taskCategory:
            filters.taskCategory ??
            null
        }
      });
    } catch (error) {
      console.error(
        "Assistant error:",
        error
      );

      return res.status(500).json({
        message:
          "The workforce assistant could not answer this question."
      });
    }
  }
);

export default router;