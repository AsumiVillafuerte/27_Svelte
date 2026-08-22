<script lang="ts">
	import {
		isPaliInstalled,
		connectWallet,
		getBalance,
		onAccountsChanged,
		onChainChanged,
		removeListeners
	} from '$lib/pali';

	let installed = $state(false);
	let address = $state('');
	let balance = $state('');
	let chainId = $state('');
	let loading = $state(false);
	let error = $state('');
	let copied = $state(false);

	$effect(() => {
		installed = isPaliInstalled();

		if (installed) {
			onAccountsChanged(async (accounts: string[]) => {
				if (accounts.length > 0) {
					address = accounts[0];
					balance = await getBalance(address);
				} else {
					address = '';
					balance = '';
				}
			});

			onChainChanged((newChainId: string) => {
				chainId = newChainId;
				if (address) {
					getBalance(address).then((b) => (balance = b));
				}
			});
		}

		return () => removeListeners();
	});

	async function handleConnect() {
		loading = true;
		error = '';
		try {
			const accounts = await connectWallet();
			address = accounts[0];
			balance = await getBalance(address);

			const provider = (window as any).ethereum;
			if (provider) {
				chainId = await provider.request({ method: 'eth_chainId' });
			}
		} catch (e: any) {
			error = e.message || 'Error al conectar';
		} finally {
			loading = false;
		}
	}

	function shortenAddress(addr: string): string {
		if (!addr) return '';
		return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
	}

	function formatChainId(id: string): string {
		const decimal = parseInt(id, 16);
		return `Chain ${decimal}`;
	}

	function copyAddress() {
		navigator.clipboard.writeText(address);
		copied = true;
		setTimeout(() => (copied = false), 1500);
	}
</script>

<div class="card" class:connected={!!address}>
	{#if !installed}
		<div class="state">
			<div class="icon warn">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M12 9v4m0 4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
				</svg>
			</div>
			<p class="msg warn">Pali Wallet no detectado</p>
			<a class="btn btn-warn" href="https://paliwallet.com/" target="_blank" rel="noopener noreferrer">
				Instalar Pali Wallet
			</a>
		</div>

	{:else if !address}
		<div class="state">
			<div class="icon pulse">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
					<path d="M9 12l2 2 4-4" />
				</svg>
			</div>
			<p class="msg">Pali Wallet listo</p>
			<button class="btn btn-primary" onclick={handleConnect} disabled={loading}>
				{#if loading}
					<span class="spinner"></span> Conectando...
				{:else}
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="btn-icon">
						<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4m-5-4l5-5-5-5m5 5H3" />
					</svg>
					Conectar
				{/if}
			</button>
		</div>

	{:else}
		<div class="state">
			<div class="avatar">
				{address.slice(2, 4).toUpperCase()}
			</div>

			<button class="address-btn" onclick={copyAddress} title="Copiar direccion">
				<span class="addr">{shortenAddress(address)}</span>
				{#if copied}
					<span class="copied">Copiado</span>
				{:else}
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="copy-icon">
						<rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
						<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
					</svg>
				{/if}
			</button>

			{#if chainId}
				<span class="chain-badge">{formatChainId(chainId)}</span>
			{/if}

			<div class="balance-box">
				<span class="balance-label">Saldo</span>
				<span class="balance-value">{Number(balance).toFixed(6)}</span>
				<span class="balance-unit">ETH</span>
			</div>
		</div>
	{/if}

	{#if error}
		<div class="error-bar">{error}</div>
	{/if}
</div>

<style>
	.card {
		background: linear-gradient(145deg, #111827, #1a1f35);
		border: 1px solid #1f2937;
		border-radius: 20px;
		padding: 32px;
		width: 100%;
		max-width: 380px;
		transition: all 0.4s ease;
		box-shadow: 0 4px 24px rgba(0, 0, 0, 0.3);
	}

	.card:hover {
		border-color: #374151;
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
	}

	.card.connected {
		border-color: #059669;
		box-shadow: 0 0 24px rgba(5, 150, 105, 0.1);
	}

	.state {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
	}

	/* Iconos */
	.icon {
		width: 64px;
		height: 64px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(5, 150, 105, 0.1);
		color: #10b981;
	}

	.icon svg {
		width: 32px;
		height: 32px;
	}

	.icon.warn {
		background: rgba(245, 158, 11, 0.1);
		color: #f59e0b;
	}

	.pulse {
		animation: pulse-ring 2s ease-out infinite;
	}

	@keyframes pulse-ring {
		0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.3); }
		70% { box-shadow: 0 0 0 12px rgba(16, 185, 129, 0); }
		100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
	}

	.msg {
		color: #9ca3af;
		font-size: 14px;
		margin: 0;
	}

	.msg.warn {
		color: #f59e0b;
	}

	/* Botones */
	.btn {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 12px 28px;
		border-radius: 12px;
		font-size: 15px;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s ease;
		text-decoration: none;
		border: none;
	}

	.btn-icon {
		width: 18px;
		height: 18px;
	}

	.btn-primary {
		background: linear-gradient(135deg, #059669, #10b981);
		color: #fff;
		box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
	}

	.btn-primary:hover:not(:disabled) {
		transform: translateY(-1px);
		box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
	}

	.btn-primary:active:not(:disabled) {
		transform: translateY(0);
	}

	.btn-primary:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.btn-warn {
		background: linear-gradient(135deg, #d97706, #f59e0b);
		color: #fff;
	}

	.btn-warn:hover {
		transform: translateY(-1px);
		box-shadow: 0 4px 16px rgba(245, 158, 11, 0.3);
	}

	.spinner {
		width: 16px;
		height: 16px;
		border: 2px solid rgba(255, 255, 255, 0.3);
		border-top-color: #fff;
		border-radius: 50%;
		animation: spin 0.6s linear infinite;
	}

	@keyframes spin {
		to { transform: rotate(360deg); }
	}

	/* Avatar y direccion */
	.avatar {
		width: 56px;
		height: 56px;
		border-radius: 16px;
		background: linear-gradient(135deg, #059669, #0d9488);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		font-weight: 700;
		color: #fff;
		letter-spacing: 1px;
	}

	.address-btn {
		display: flex;
		align-items: center;
		gap: 8px;
		background: #1f2937;
		border: 1px solid #374151;
		border-radius: 10px;
		padding: 10px 16px;
		cursor: pointer;
		transition: all 0.2s;
		color: #e5e7eb;
	}

	.address-btn:hover {
		border-color: #4b5563;
		background: #283040;
	}

	.addr {
		font-family: 'Courier New', monospace;
		font-size: 14px;
	}

	.copied {
		color: #10b981;
		font-size: 12px;
		font-weight: 600;
	}

	.copy-icon {
		width: 14px;
		height: 14px;
		color: #6b7280;
	}

	.chain-badge {
		font-size: 12px;
		color: #6b7280;
		background: #1f2937;
		padding: 4px 12px;
		border-radius: 20px;
		border: 1px solid #374151;
	}

	/* Balance */
	.balance-box {
		display: flex;
		align-items: baseline;
		gap: 6px;
		margin-top: 8px;
		padding: 20px;
		background: rgba(5, 150, 105, 0.05);
		border: 1px solid rgba(5, 150, 105, 0.15);
		border-radius: 14px;
		width: 100%;
		justify-content: center;
	}

	.balance-label {
		color: #6b7280;
		font-size: 13px;
		text-transform: uppercase;
		letter-spacing: 1px;
	}

	.balance-value {
		color: #10b981;
		font-size: 28px;
		font-weight: 700;
		font-family: 'Courier New', monospace;
	}

	.balance-unit {
		color: #6b7280;
		font-size: 14px;
		font-weight: 500;
	}

	.error-bar {
		margin-top: 16px;
		padding: 10px 16px;
		background: rgba(239, 68, 68, 0.1);
		border: 1px solid rgba(239, 68, 68, 0.2);
		border-radius: 10px;
		color: #f87171;
		font-size: 13px;
		text-align: center;
	}
</style>
