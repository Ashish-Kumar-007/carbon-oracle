import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";

// Re-export commonly used testing utilities
export { expect, ethers, loadFixture };

// Helper function to get current timestamp
export async function getCurrentTimestamp(): Promise<number> {
  const block = await ethers.provider.getBlock("latest");
  return block!.timestamp;
}

// Helper function to advance time
export async function advanceTime(seconds: number): Promise<void> {
  await ethers.provider.send("evm_increaseTime", [seconds]);
  await ethers.provider.send("evm_mine", []);
}

// Helper function to set next block timestamp
export async function setNextBlockTimestamp(timestamp: number): Promise<void> {
  await ethers.provider.send("evm_setNextBlockTimestamp", [timestamp]);
  await ethers.provider.send("evm_mine", []);
}

// Helper function to impersonate account
export async function impersonateAccount(address: string): Promise<ethers.Signer> {
  await ethers.provider.send("hardhat_impersonateAccount", [address]);
  return await ethers.getSigner(address);
}

// Helper function to stop impersonating account
export async function stopImpersonatingAccount(address: string): Promise<void> {
  await ethers.provider.send("hardhat_stopImpersonatingAccount", [address]);
}

// Helper function to set balance
export async function setBalance(address: string, balance: string): Promise<void> {
  await ethers.provider.send("hardhat_setBalance", [address, balance]);
}

// Helper function to reset fork
export async function resetFork(): Promise<void> {
  await ethers.provider.send("hardhat_reset", []);
}

// Helper function to fork from specific block
export async function forkFromBlock(blockNumber: number): Promise<void> {
  await ethers.provider.send("hardhat_reset", [
    {
      forking: {
        jsonRpcUrl: process.env.MAINNET_URL || "",
        blockNumber: blockNumber,
      },
    },
  ]);
}
