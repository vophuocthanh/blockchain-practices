import { http, createConfig, cookieStorage, createStorage } from "wagmi";
import { hardhat, polygonAmoy, sepolia } from "wagmi/chains";
import { injected } from "wagmi/connectors";

export const wagmiConfig = createConfig({
  chains: [hardhat, polygonAmoy, sepolia],
  connectors: [injected()],
  ssr: true,
  storage: createStorage({
    storage: cookieStorage,
  }),
  transports: {
    [hardhat.id]: http("http://127.0.0.1:8545"),
    [polygonAmoy.id]: http(
      process.env.NEXT_PUBLIC_POLYGON_AMOY_RPC ??
      "https://rpc-amoy.polygon.technology"
    ),
    [sepolia.id]: http(
      process.env.NEXT_PUBLIC_SEPOLIA_RPC ?? "https://rpc.sepolia.org"
    ),
  },
});

// Contract addresses (from Hardhat local deployment)
export const CONTRACT_ADDRESSES = {
  productRegistry:
    (process.env.NEXT_PUBLIC_PRODUCT_REGISTRY_ADDRESS as `0x${string}`) ??
    "0x5FbDB2315678afecb367f032d93F642f64180aa3",
  supplyChainTracker:
    (process.env.NEXT_PUBLIC_SUPPLY_CHAIN_TRACKER_ADDRESS as `0x${string}`) ??
    "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
} as const;
