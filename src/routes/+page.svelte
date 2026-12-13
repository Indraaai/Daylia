<script lang="ts">
	import { resolve } from '$app/paths';
	import { ArrowRight, CircleCheck, Gauge, Layers3, Menu, Target, X } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';

	let menuOpen = $state(false);
	let activeFaq = $state<number | null>(0);

	const faqs = [
		{
			question: 'Apakah Goals Tracker gratis digunakan?',
			answer:
				'Ya. Kamu bisa mulai mengatur tujuan tanpa biaya dan menambahkan target baru kapan saja.'
		},
		{
			question: 'Bisa digunakan untuk tujuan pribadi dan kerja?',
			answer:
				'Bisa. Buat ruang tujuan untuk karier, kesehatan, keuangan, atau apa pun yang ingin kamu capai.'
		},
		{
			question: 'Apakah data tujuan saya aman?',
			answer:
				'Setiap akun memiliki ruang pribadi, sehingga progres dan tujuanmu hanya dapat diakses olehmu.'
		}
	];

	const previewGoals = [
		{ name: 'Bangun rutinitas sehat', progress: '82%', detail: '8 dari 10 kebiasaan selesai' },
		{ name: 'Pelajari skill baru', progress: '54%', detail: '6 dari 12 milestone selesai' },
		{ name: 'Dana liburan', progress: '41%', detail: 'Rp4,1 jt dari Rp10 jt' }
	];

	const steps = [
		{
			title: 'Tulis tujuanmu',
			text: 'Mulai dari satu hal yang paling ingin kamu wujudkan.'
		},
		{
			title: 'Pecah menjadi aksi',
			text: 'Susun milestone yang realistis dan mudah ditindaklanjuti.'
		},
		{
			title: 'Lihat dirimu bertumbuh',
			text: 'Tinjau progres, sesuaikan rencana, dan lanjutkan langkah berikutnya.'
		}
	];
</script>

<svelte:head>
	<title>Goals Tracker — Wujudkan tujuan, satu langkah setiap hari</title>
	<meta
		name="description"
		content="Goals Tracker membantu kamu mengubah tujuan besar menjadi progres kecil yang konsisten."
	/>
</svelte:head>

<div class="min-h-screen overflow-hidden bg-background text-foreground">
	<div
		class="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[680px] bg-[radial-gradient(circle_at_50%_-10%,oklch(0.96_0_0),transparent_65%)]"
	></div>

	<header class="relative z-20 border-b border-border/60 bg-background/80 backdrop-blur-xl">
		<div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 lg:px-8">
			<a href={resolve('/')} class="flex items-center gap-2.5 font-semibold tracking-tight">
				<span
					class="flex size-8 items-center justify-center rounded-xl bg-foreground text-background shadow-sm"
				>
					<Target size={17} strokeWidth={2.5} />
				</span>
				<span>Goals Tracker</span>
			</a>

			<nav class="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
				<a class="transition-colors hover:text-foreground" href="#cara-kerja">Cara kerja</a>
				<a class="transition-colors hover:text-foreground" href="#fitur">Fitur</a>
				<a class="transition-colors hover:text-foreground" href="#faq">FAQ</a>
			</nav>

			<div class="hidden items-center gap-3 md:flex">
				<ThemeToggle />
				<Button href={resolve('/(auth)/login')} variant="ghost" size="sm">Masuk</Button>
				<Button href={resolve('/(auth)/register')} size="sm">Mulai gratis</Button>
			</div>

			<div class="flex items-center gap-1 md:hidden">
				<ThemeToggle />
				<button
					class="rounded-lg p-2 hover:bg-muted"
					aria-label="Buka menu"
					onclick={() => (menuOpen = !menuOpen)}
				>
					{#if menuOpen}
						<X size={20} />
					{:else}
						<Menu size={20} />
					{/if}
				</button>
			</div>
		</div>

		{#if menuOpen}
			<div class="border-t px-5 py-4 md:hidden">
				<nav class="flex flex-col gap-1 text-sm">
					<a
						class="rounded-md px-3 py-2 hover:bg-muted"
						href="#cara-kerja"
						onclick={() => (menuOpen = false)}
					>
						Cara kerja
					</a>
					<a
						class="rounded-md px-3 py-2 hover:bg-muted"
						href="#fitur"
						onclick={() => (menuOpen = false)}
					>
						Fitur
					</a>
					<a
						class="rounded-md px-3 py-2 hover:bg-muted"
						href="#faq"
						onclick={() => (menuOpen = false)}
					>
						FAQ
					</a>
					<div class="mt-3 flex gap-2 border-t pt-3">
						<Button href={resolve('/(auth)/login')} variant="outline" class="flex-1">Masuk</Button>
						<Button href={resolve('/(auth)/register')} class="flex-1">Mulai gratis</Button>
					</div>
				</nav>
			</div>
		{/if}
	</header>

	<main class="relative z-10">
		<section class="mx-auto max-w-6xl px-5 pt-20 pb-20 text-center lg:px-8 lg:pt-28 lg:pb-28">
			<div
				class="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm"
			>
				<span class="size-1.5 rounded-full bg-primary"></span>
				Rencanakan lebih baik, jalani lebih konsisten
			</div>

			<h1
				class="mx-auto max-w-4xl text-4xl leading-[1.08] font-semibold tracking-[-0.045em] sm:text-6xl lg:text-7xl"
			>
				Tujuan besar dimulai dari <span class="text-muted-foreground">langkah kecil.</span>
			</h1>

			<p class="mx-auto mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
				Susun tujuanmu, pecah menjadi aksi yang jelas, dan lihat progres yang membuatmu terus
				bergerak maju.
			</p>

			<div class="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
				<Button href={resolve('/(auth)/register')} size="lg" class="group w-full sm:w-auto">
					Mulai perjalananmu
					<ArrowRight size={16} class="ml-2 transition-transform group-hover:translate-x-0.5" />
				</Button>
				<Button href="#cara-kerja" variant="outline" size="lg" class="w-full sm:w-auto">
					Lihat cara kerja
				</Button>
			</div>

			<p class="mt-4 text-xs text-muted-foreground">Gratis untuk memulai · Tanpa kartu kredit</p>
		</section>

		<section class="mx-auto max-w-5xl px-5 lg:px-8" aria-label="Preview Goals Tracker">
			<div
				class="rounded-2xl border border-border/80 bg-card p-2 shadow-2xl shadow-black/[0.08] sm:p-3"
			>
				<div class="overflow-hidden rounded-xl border border-border bg-muted/25">
					<div class="flex h-11 items-center justify-between border-b bg-background px-4 sm:px-5">
						<div class="flex items-center gap-2 text-xs font-semibold">
							<span class="size-5 rounded-md bg-foreground"></span>
							Goals Tracker
						</div>
						<div class="hidden items-center gap-3 text-[11px] text-muted-foreground sm:flex">
							<span>Dashboard</span>
							<span>My goals</span>
							<span>Settings</span>
							<span class="size-6 rounded-full bg-muted"></span>
						</div>
						<span class="size-6 rounded-full bg-muted sm:hidden"></span>
					</div>

					<div class="grid gap-5 p-5 sm:grid-cols-[1fr_1.6fr] sm:p-8">
						<div class="space-y-5 text-left">
							<div>
								<p class="text-xs text-muted-foreground">Senin, 12 Mei 2025</p>
								<h2 class="mt-1 text-xl font-semibold tracking-tight">Selamat pagi, Raka</h2>
							</div>

							<div class="rounded-xl border bg-background p-4">
								<div class="flex items-center justify-between">
									<span class="text-xs font-medium">Progress keseluruhan</span>
									<Gauge size={15} class="text-muted-foreground" />
								</div>
								<div class="mt-4 flex items-end justify-between">
									<span class="text-3xl font-semibold tracking-tight">68%</span>
									<span class="text-xs text-muted-foreground">+12% bulan ini</span>
								</div>
								<div class="mt-3 h-2 rounded-full bg-muted">
									<div class="h-2 w-[68%] rounded-full bg-foreground"></div>
								</div>
							</div>

							<div class="rounded-xl border bg-background p-4">
								<div class="flex items-center justify-between">
									<span class="text-xs font-medium">Fokus hari ini</span>
									<span class="text-[11px] text-muted-foreground">2 dari 3 selesai</span>
								</div>
								<div class="mt-3 space-y-3 text-xs">
									<div class="flex items-center gap-2">
										<CircleCheck size={15} />
										<span class="text-muted-foreground line-through">Baca 20 halaman</span>
									</div>
									<div class="flex items-center gap-2">
										<CircleCheck size={15} />
										<span class="text-muted-foreground line-through">Review rencana mingguan</span>
									</div>
									<div class="flex items-center gap-2">
										<span class="size-[15px] rounded-full border"></span>
										<span>Latihan 30 menit</span>
									</div>
								</div>
							</div>
						</div>

						<div class="rounded-xl border bg-background p-4 text-left sm:p-5">
							<div class="flex items-center justify-between">
								<div>
									<p class="text-xs text-muted-foreground">Tujuan aktif</p>
									<h3 class="mt-1 font-semibold">Perjalanan tahun ini</h3>
								</div>
								<span class="rounded-md border px-2 py-1 text-[11px] text-muted-foreground">
									+ Tambah
								</span>
							</div>

							<div class="mt-5 space-y-4">
								{#each previewGoals as goal (goal.name)}
									<div class="rounded-lg border p-3">
										<div class="flex justify-between text-xs">
											<span class="font-medium">{goal.name}</span>
											<span class="text-muted-foreground">{goal.progress}</span>
										</div>
										<div class="mt-2 h-1.5 rounded-full bg-muted">
											<div
												class="h-1.5 rounded-full bg-foreground"
												style={`width: ${goal.progress}`}
											></div>
										</div>
										<p class="mt-2 text-[11px] text-muted-foreground">{goal.detail}</p>
									</div>
								{/each}
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>

		<section id="fitur" class="mx-auto max-w-6xl px-5 py-24 lg:px-8 lg:py-32">
			<div class="max-w-xl">
				<p class="text-sm font-medium text-muted-foreground">Satu tempat untuk semuanya</p>
				<h2 class="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
					Lebih sedikit menebak.<br />
					Lebih banyak <span class="text-muted-foreground">melakukan.</span>
				</h2>
			</div>

			<div class="mt-12 grid gap-4 md:grid-cols-3">
				<div class="rounded-2xl border bg-card p-6">
					<div
						class="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
					>
						<Target size={19} />
					</div>
					<h3 class="mt-5 font-semibold">Tujuan yang jelas</h3>
					<p class="mt-2 text-sm leading-6 text-muted-foreground">
						Ubah keinginan yang abstrak menjadi tujuan yang bisa kamu lihat dan ukur.
					</p>
				</div>

				<div class="rounded-2xl border bg-card p-6">
					<div
						class="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
					>
						<Layers3 size={19} />
					</div>
					<h3 class="mt-5 font-semibold">Langkah yang terarah</h3>
					<p class="mt-2 text-sm leading-6 text-muted-foreground">
						Pecah tujuan besar menjadi milestone kecil yang terasa mudah dilakukan.
					</p>
				</div>

				<div class="rounded-2xl border bg-card p-6">
					<div
						class="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
					>
						<Gauge size={19} />
					</div>
					<h3 class="mt-5 font-semibold">Progres yang terlihat</h3>
					<p class="mt-2 text-sm leading-6 text-muted-foreground">
						Pantau perkembanganmu dan rayakan setiap kemajuan, sekecil apa pun.
					</p>
				</div>
			</div>
		</section>

		<section id="cara-kerja" class="border-y bg-muted/35">
			<div
				class="mx-auto grid max-w-6xl gap-12 px-5 py-24 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-28"
			>
				<div>
					<p class="text-sm font-medium text-muted-foreground">Cara kerja</p>
					<h2 class="mt-3 max-w-md text-3xl font-semibold tracking-tight sm:text-4xl">
						Konsistensi terasa mudah saat arahnya jelas.
					</h2>
					<p class="mt-5 max-w-md leading-7 text-muted-foreground">
						Tidak perlu sistem yang rumit. Cukup mulai dari apa yang ingin kamu capai, lalu biarkan
						Goals Tracker membantumu tetap pada jalurnya.
					</p>
					<a
						href={resolve('/(auth)/register')}
						class="mt-7 inline-flex items-center gap-2 text-sm font-medium underline-offset-4 hover:underline"
					>
						Buat tujuan pertama
						<ArrowRight size={15} />
					</a>
				</div>

				<div class="space-y-3">
					{#each steps as step, i (step.title)}
						<div class="flex gap-4 rounded-xl border bg-background p-5">
							<span
								class="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background"
							>
								{i + 1}
							</span>
							<div>
								<h3 class="font-medium">{step.title}</h3>
								<p class="mt-1 text-sm text-muted-foreground">{step.text}</p>
							</div>
						</div>
					{/each}
				</div>
			</div>
		</section>

		<section id="faq" class="mx-auto max-w-3xl px-5 py-24 lg:px-8 lg:py-32">
			<div class="text-center">
				<p class="text-sm font-medium text-muted-foreground">Pertanyaan umum</p>
				<h2 class="mt-3 text-3xl font-semibold tracking-tight">Masih penasaran?</h2>
			</div>

			<div class="mt-10 divide-y rounded-2xl border bg-card px-5">
				{#each faqs as faq, i (faq.question)}
					<div>
						<button
							class="flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-medium"
							onclick={() => (activeFaq = activeFaq === i ? null : i)}
							aria-expanded={activeFaq === i}
						>
							<span>{faq.question}</span>
							<span class="text-xl font-normal text-muted-foreground">
								{activeFaq === i ? '−' : '+'}
							</span>
						</button>
						{#if activeFaq === i}
							<p class="-mt-2 pr-8 pb-5 text-sm leading-6 text-muted-foreground">{faq.answer}</p>
						{/if}
					</div>
				{/each}
			</div>
		</section>

		<section
			class="mx-5 mb-24 overflow-hidden rounded-3xl bg-foreground px-6 py-16 text-center text-background sm:px-12 lg:mx-auto lg:max-w-6xl"
		>
			<div class="mx-auto max-w-2xl">
				<h2 class="text-3xl font-semibold tracking-tight sm:text-4xl">
					Tujuanmu layak diperjuangkan.
				</h2>
				<p class="mt-4 text-background/65">
					Mulai hari ini, satu langkah kecil yang bisa membuat perbedaan besar.
				</p>
				<Button
					href={resolve('/(auth)/register')}
					variant="secondary"
					size="lg"
					class="mt-8 inline-flex items-center gap-2"
				>
					Mulai gratis
					<ArrowRight size={16} />
				</Button>
			</div>
		</section>
	</main>

	<footer class="border-t">
		<div
			class="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-8"
		>
			<div class="flex items-center gap-2 font-medium text-foreground">
				<span
					class="flex size-6 items-center justify-center rounded-md bg-foreground text-background"
				>
					<Target size={13} />
				</span>
				Goals Tracker
			</div>
			<p>© 2025 Goals Tracker. Dibuat untuk langkah yang berarti.</p>
		</div>
	</footer>
</div>
