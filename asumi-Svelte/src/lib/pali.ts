import { BrowserProvider, formatEther } from 'ethers';

interface PaliWindow extends Window {
	pali?: any;
	ethereum?: any;
}

declare const window: PaliWindow;

export function isPaliInstalled(): boolean {
	return typeof window !== 'undefined' && !!(window.pali || window.ethereum);
}

export function getEvmProvider(): any | null {
	if (typeof window === 'undefined') return null;
	return window.ethereum ?? null;
}

export async function connectWallet(): Promise<string[]> {
	const provider = getEvmProvider();
	if (!provider) throw new Error('Pali Wallet no está instalado');

	const accounts: string[] = await provider.request({
		method: 'eth_requestAccounts',
		params: []
	});

	return accounts;
}

export async function getBalance(address: string): Promise<string> {
	const provider = getEvmProvider();
	if (!provider) throw new Error('Pali Wallet no está instalado');

	const browserProvider = new BrowserProvider(provider);
	const balance = await browserProvider.getBalance(address);
	return formatEther(balance);
}

export async function getChainId(): Promise<string> {
	const provider = getEvmProvider();
	if (!provider) throw new Error('Pali Wallet no está instalado');

	const chainId: string = await provider.request({ method: 'eth_chainId' });
	return chainId;
}

export function onAccountsChanged(callback: (accounts: string[]) => void): void {
	const provider = getEvmProvider();
	if (!provider) return;
	provider.on('accountsChanged', callback);
}

export function onChainChanged(callback: (chainId: string) => void): void {
	const provider = getEvmProvider();
	if (!provider) return;
	provider.on('chainChanged', callback);
}

export function removeListeners(): void {
	const provider = getEvmProvider();
	if (!provider) return;
	provider.removeAllListeners('accountsChanged');
	provider.removeAllListeners('chainChanged');
}
