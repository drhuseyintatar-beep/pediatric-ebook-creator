import { describe, it, expect, vi } from "vitest";
import { generateContentWithAI, generateTitleWithAI } from "./contentService.js";
import * as llmModule from "../_core/llm.js";

// Mock the LLM module
vi.mock("../_core/llm", () => ({
  invokeLLM: vi.fn(),
}));

describe("ContentService", () => {
  describe("generateContentWithAI", () => {
    it("should generate content with Turkish language", async () => {
      const mockContent = "# Kolik Rehberi\n\nKolik nedir...";
      vi.mocked(llmModule.invokeLLM).mockResolvedValue({
        choices: [{ message: { content: mockContent } }],
      } as any);

      const result = await generateContentWithAI({
        topic: "Kolik",
        language: "tr",
        style: "warm",
        ageGroup: "0-1",
        complexity: "intermediate",
        contentLength: "medium",
      });

      expect(result).toBe(mockContent);
      const call = vi.mocked(llmModule.invokeLLM).mock.calls.at(-1)![0];
      const system = String(call.messages[0].content);
      const user = String(call.messages[1].content);
      // Model hekimi taklit etmez, kaynak uydurmaz, Türk Neonatoloji Derneği'ni doğru adlandırır
      expect(system).not.toContain("Sen Uzm. Dr.");
      expect(system).toContain("uydurma");
      expect(system).toContain("Türk Neonatoloji Derneği");
      expect(system).not.toContain("Nöroloji");
      expect(user).toContain("Ne Zaman Doktora Başvurmalı");
      expect(user).toContain("112");
      expect(llmModule.invokeLLM).toHaveBeenCalled();
    });

    it("should generate content with English language", async () => {
      const mockContent = "# Colic Guide\n\nColic is...";
      vi.mocked(llmModule.invokeLLM).mockResolvedValue({
        choices: [{ message: { content: mockContent } }],
      } as any);

      const result = await generateContentWithAI({
        topic: "Colic",
        language: "en",
        style: "scientific",
        ageGroup: "0-1",
        complexity: "advanced",
        contentLength: "long",
      });

      expect(result).toBe(mockContent);
      const call = vi.mocked(llmModule.invokeLLM).mock.calls.at(-1)![0];
      expect(String(call.messages[0].content)).toContain("English");
    });

    it("should throw error on invalid LLM response", async () => {
      vi.mocked(llmModule.invokeLLM).mockResolvedValue({
        choices: [{ message: { content: null } }],
      } as any);

      await expect(
        generateContentWithAI({
          topic: "Test",
          language: "tr",
          style: "warm",
          ageGroup: "all",
          complexity: "intermediate",
          contentLength: "medium",
        })
      ).rejects.toThrow("İçerik oluşturulamadı");
    });
  });

  describe("generateTitleWithAI", () => {
    it("should generate title in Turkish", async () => {
      const mockTitle = "📖 Kolik: Bebeğinizin Ağlaması Rehberi";
      vi.mocked(llmModule.invokeLLM).mockResolvedValue({
        choices: [{ message: { content: mockTitle } }],
      } as any);

      const result = await generateTitleWithAI("Kolik", "tr");

      expect(result).toBe(mockTitle);
      expect(llmModule.invokeLLM).toHaveBeenCalled();
    });

    it("should generate title in English", async () => {
      const mockTitle = "Understanding Colic: A Parent's Guide";
      vi.mocked(llmModule.invokeLLM).mockResolvedValue({
        choices: [{ message: { content: mockTitle } }],
      } as any);

      const result = await generateTitleWithAI("Colic", "en");

      expect(result).toBe(mockTitle);
    });

    it("should return fallback title on error", async () => {
      vi.mocked(llmModule.invokeLLM).mockRejectedValue(
        new Error("LLM error")
      );

      const result = await generateTitleWithAI("Test Topic", "tr");

      expect(result).toBe("📖 Test Topic Rehberi");
    });
  });
});
