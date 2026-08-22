<script lang="ts">
	import WalletConnect from '$lib/components/WalletConnect.svelte';
</script>

<svelte:head>
	<title>Conecta tu wallet - Asumi</title>
</svelte:head>

<main>
	<div class="hero">
		<div class="badge">Syscoin + EVM</div>
		<h1>Conecta tu wallet</h1>
		<p>Conecta Pali Wallet, consulta tu direccion y saldo en la blockchain</p>
	</div>

	<WalletConnect />

	<footer>
		<p>Powered by <strong>ethers.js</strong> + <strong>Pali Wallet</strong></p>
	</footer>
</main>

<style>
	main {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 40px 20px;
		background:
			radial-gradient(ellipse at 20% 50%, rgba(5, 150, 105, 0.06) 0%, transparent 60%),
			radial-gradient(ellipse at 80% 20%, rgba(13, 148, 136, 0.04) 0%, transparent 50%),
			#0a0a1a;
		gap: 40px;
	}

	.hero {
		text-align: center;
	}

	.badge {
		display: inline-block;
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 1.5px;
		color: #10b981;
		background: rgba(16, 185, 129, 0.1);
		border: 1px solid rgba(16, 185, 129, 0.2);
		padding: 6px 16px;
		border-radius: 20px;
		margin-bottom: 20px;
	}

	.hero h1 {
		font-size: 2.4rem;
		font-weight: 700;
		color: #f3f4f6;
		margin: 0 0 12px;
		background: linear-gradient(135deg, #f3f4f6, #10b981);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	.hero p {
		color: #6b7280;
		margin: 0;
		font-size: 1rem;
		max-width: 320px;
	}

	footer {
		margin-top: 20px;
	}

	footer p {
		color: #374151;
		font-size: 12px;
		margin: 0;
	}

	footer strong {
		color: #4b5563;
	}
</style>
