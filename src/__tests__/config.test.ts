describe("Environment Config Module (Issue #272)", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe("validateRequiredEnv & initEnv", () => {
    it("valid config -> loads successfully when required env vars are present", async () => {
      process.env.ADMIN_SECRET_KEY = "test-secret-key";
      process.env.PROJECT_REGISTRY_CONTRACT_ID = "C1234567890";

      jest.resetModules();
      const mod = await import("../config");
      expect(() => mod.validateRequiredEnv()).not.toThrow();
      const env = mod.initEnv();
      expect(env).toBeDefined();
      expect(env.ADMIN_SECRET_KEY).toBe("test-secret-key");
      expect(env.PROJECT_REGISTRY_CONTRACT_ID).toBe("C1234567890");
    });

    it("missing ADMIN_SECRET_KEY -> throws clear error message", async () => {
      delete process.env.ADMIN_SECRET_KEY;
      process.env.PROJECT_REGISTRY_CONTRACT_ID = "C1234567890";

      jest.resetModules();
      const mod = await import("../config");
      expect(() => mod.validateRequiredEnv()).toThrow(
        /Missing required environment variable: ADMIN_SECRET_KEY/,
      );
    });

    it("missing PROJECT_REGISTRY_CONTRACT_ID -> throws clear error message", async () => {
      process.env.ADMIN_SECRET_KEY = "test-secret-key";
      delete process.env.PROJECT_REGISTRY_CONTRACT_ID;

      jest.resetModules();
      const mod = await import("../config");
      expect(() => mod.validateRequiredEnv()).toThrow(
        /Missing required environment variable: PROJECT_REGISTRY_CONTRACT_ID/,
      );
    });

    it("invalid STELLAR_NETWORK -> throws an actionable error message", async () => {
      process.env.ADMIN_SECRET_KEY = "test-secret-key";
      process.env.PROJECT_REGISTRY_CONTRACT_ID = "C1234567890";
      process.env.STELLAR_NETWORK = "invalid-network";

      jest.resetModules();
      const mod = await import("../config");
      expect(() => mod.validateRequiredEnv()).toThrow(/STELLAR_NETWORK/);
      expect(() => mod.validateRequiredEnv()).toThrow(/testnet|mainnet/);
    });
  });

  describe("Optional environment variable defaults", () => {
    it("provides fallback defaults for optional configuration fields", async () => {
      delete process.env.STELLAR_NETWORK;
      delete process.env.RPC_URL;
      delete process.env.PORT;
      delete process.env.FRONTEND_URL;

      jest.resetModules();
      const mod = await import("../config");

      expect(mod.config.STELLAR_NETWORK).toBe("testnet");
      expect(mod.config.RPC_URL).toBe("https://soroban-testnet.stellar.org");
      expect(mod.config.PORT).toBe(3001);
      expect(mod.config.FRONTEND_URL).toBe("http://localhost:3000");
    });

    it("lib/env initEnv returns default port and frontend url", () => {
      const mod = jest.requireActual<typeof import("../lib/env")>("../lib/env");
      const libEnv = mod.initEnv();
      expect(libEnv.PORT).toBeDefined();
      expect(libEnv.FRONTEND_URL).toBeDefined();
    });
  });
});
