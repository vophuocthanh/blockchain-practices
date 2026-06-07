"use client";

import { useReadContract, useWriteContract, useAccount } from "wagmi";
import { CONTRACT_ADDRESSES } from "@/lib/web3";
import ProductRegistryABI from "../../artifacts/contracts/ProductRegistry.sol/ProductRegistry.json";
import SupplyChainTrackerABI from "../../artifacts/contracts/SupplyChainTracker.sol/SupplyChainTracker.json";

// ==================== PRODUCT REGISTRY HOOKS ====================

export function useProductRegistry() {
  const { address } = useAccount();

  const { data: productCount, refetch: refetchCount } = useReadContract({
    address: CONTRACT_ADDRESSES.productRegistry,
    abi: ProductRegistryABI.abi,
    functionName: "getProductCount",
  });

  const { writeContractAsync: registerProduct, isPending: isRegistering } =
    useWriteContract();

  const register = async (params: {
    productId: string;
    name: string;
    category: string;
    origin: string;
    farmName: string;
    farmerId: string;
    harvestDate: bigint;
  }) => {
    const tx = await registerProduct({
      address: CONTRACT_ADDRESSES.productRegistry,
      abi: ProductRegistryABI.abi,
      functionName: "registerProduct",
      args: [
        params.productId,
        params.name,
        params.category,
        params.origin,
        params.farmName,
        params.farmerId,
        params.harvestDate,
      ],
    });
    return tx;
  };

  // Read product
  const useGetProduct = (productId: string) =>
    useReadContract({
      address: CONTRACT_ADDRESSES.productRegistry,
      abi: ProductRegistryABI.abi,
      functionName: "getProduct",
      args: productId ? [productId] : undefined,
      query: { enabled: !!productId },
    });

  return {
    productCount: productCount as bigint | undefined,
    refetchCount,
    register,
    isRegistering,
    useGetProduct,
    address,
  };
}

// ==================== SUPPLY CHAIN TRACKER HOOKS ====================

export function useSupplyChainTracker() {
  const { address } = useAccount();

  const { data: trackedProductCount } = useReadContract({
    address: CONTRACT_ADDRESSES.supplyChainTracker,
    abi: SupplyChainTrackerABI.abi,
    functionName: "getTrackedProductCount",
  });

  const { writeContractAsync: recordEvent, isPending: isRecording } =
    useWriteContract();

  const record = async (params: {
    productId: string;
    action: number;
    location: string;
    responsibleParty: string;
    temperature: number;
    humidity: number;
    notes: string;
  }) => {
    const tx = await recordEvent({
      address: CONTRACT_ADDRESSES.supplyChainTracker,
      abi: SupplyChainTrackerABI.abi,
      functionName: "recordEvent",
      args: [
        params.productId,
        params.action,
        params.location,
        params.responsibleParty,
        params.temperature,
        params.humidity,
        params.notes,
      ],
    });
    return tx;
  };

  const { writeContractAsync: verifyEvent, isPending: isVerifying } =
    useWriteContract();

  const verify = async (productId: string, stepIndex: bigint) => {
    const tx = await verifyEvent({
      address: CONTRACT_ADDRESSES.supplyChainTracker,
      abi: SupplyChainTrackerABI.abi,
      functionName: "verifyEvent",
      args: [productId, stepIndex],
    });
    return tx;
  };

  // Read events for a product
  const useGetProductEvents = (productId: string) =>
    useReadContract({
      address: CONTRACT_ADDRESSES.supplyChainTracker,
      abi: SupplyChainTrackerABI.abi,
      functionName: "getProductEvents",
      args: productId ? [productId] : undefined,
      query: { enabled: !!productId },
    });

  // Read single event
  const useGetEvent = (productId: string, stepIndex: number) =>
    useReadContract({
      address: CONTRACT_ADDRESSES.supplyChainTracker,
      abi: SupplyChainTrackerABI.abi,
      functionName: "getSupplyChainEvent",
      args: productId ? [productId, BigInt(stepIndex)] : undefined,
      query: { enabled: !!productId },
    });

  // Check if verifier
  const { data: isVerifier } = useReadContract({
    address: CONTRACT_ADDRESSES.supplyChainTracker,
    abi: SupplyChainTrackerABI.abi,
    functionName: "isVerifier",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  return {
    trackedProductCount: trackedProductCount as bigint | undefined,
    record,
    isRecording,
    verify,
    isVerifying,
    useGetProductEvents,
    useGetEvent,
    isVerifier: isVerifier as boolean | undefined,
    address,
  };
}
