<script lang="ts">
	import { onMount } from 'svelte';
	import Lenis from 'lenis';
	import { resolve } from '$app/paths';
	import {
		ArrowRight,
		BookOpen,
		CalendarPlus,
		CircleCheck,
		Gauge,
		Kanban,
		Mail,
		Menu,
		Target,
		Users,
		X
	} from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import DayliaLogo from '#lib/components/DayliaLogo.svelte';

	let menuOpen = $state(false);
	let activeFaq = $state<number | null>(0);
	let previewReady = $state(false);
	let now = $state(new Date());
	let lenis: Lenis | null = null;

	let focusTasks = $state([
		{ id: 1, label: 'Baca 20 halaman', done: true },
		{ id: 2, label: 'Review rencana mingguan', done: true },
		{ id: 3, label: 'Latihan 30 menit', done: false }
	]);

	let formattedDate = $derived(
		now.toLocaleDateString('id-ID', {
			weekday: 'long',
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		})
	);

	let greeting = $derived.by(() => {
		const hour = now.getHours();
		if (hour < 11) return 'Selamat pagi';
		if (hour < 15) return 'Selamat siang';
		if (hour < 19) return 'Selamat sore';
		return 'Selamat malam';
	});

	let doneFocusCount = $derived(focusTasks.filter((t) => t.done).length);
	let overallProgress = $derived(52 + doneFocusCount * 11);

	onMount(() => {
		const timer = setInterval(() => {
			now = new Date();
		}, 60_000);

		const rafIdRef = { id: 0 };
		lenis = new Lenis({ duration: 0.65, wheelMultiplier: 1.15, smoothWheel: true });
		function raf(time: number) {
			lenis?.raf(time);
			rafIdRef.id = requestAnimationFrame(raf);
		}
		rafIdRef.id = requestAnimationFrame(raf);

		requestAnimationFrame(() => {
			previewReady = true;
		});

		return () => {
			clearInterval(timer);
			cancelAnimationFrame(rafIdRef.id);
			lenis?.destroy();
		};
	});

	function scrollToSection(e: MouseEvent, selector: string) {
		if (!lenis) return;
		e.preventDefault();
		menuOpen = false;
		lenis.scrollTo(selector, { offset: -20 });
	}

	const faqs = [
		{
			question: 'Apakah DAILYA gratis digunakan?',
			answer:
				'Ya. Kamu bisa mulai mengatur tujuan tanpa biaya dan menambahkan target baru kapan saja.'
		},
		{
			question: 'Bisa digunakan untuk tujuan pribadi dan kerja?',
			answer:
				'Bisa. Buat ruang tujuan untuk karier, kesehatan, keuangan, atau apa pun yang ingin kamu capai.'
		},
		{
			question: 'Bisakah mengerjakan satu target bareng teman?',
			answer:
				'Bisa! Kamu bisa mengundang teman lewat email atau membagikan link undangan dari halaman detail target agar kalian bisa menyelesaikan milestone bersama.'
		},
		{
			question: 'Apakah data tujuan saya aman?',
			answer:
				'Setiap akun memiliki ruang pribadi, dan hanya target yang kamu bagikan yang bisa diakses oleh teman yang kamu undang.'
		}
	];

	const previewGoals = [
		{
			name: 'Bangun rutinitas sehat',
			progress: '82%',
			detail: '8 dari 10 kebiasaan selesai',
			shared: null
		},
		{
			name: 'Pelajari skill baru',
			progress: '64%',
			detail: '8 dari 12 milestone selesai',
			shared: 'Shared · 2 orang'
		},
		{
			name: 'Dana liburan',
			progress: '41%',
			detail: 'Rp4,1 jt dari Rp10 jt',
			shared: null
		}
	];

	const steps = [
		{
			title: 'Tetapkan target utama',
			text: 'Tentukan tujuan spesifik lengkap dengan kategori, motivasi, dan tenggat waktu yang jelas.'
		},
		{
			title: 'Pecah menjadi ritme harian',
			text: 'Susun milestone dan langkah kecil agar progres terasa ringan dan terukur setiap hari.'
		},
		{
			title: 'Eksekusi, refleksi & kolaborasi',
			text: 'Pantau lewat Kanban, catat jurnal harian, terima pengingat email, atau capai bersama teman.'
		}
	];

	const structuredData = JSON.stringify({
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'SoftwareApplication',
				name: 'DAILYA',
				url: 'https://dailya.my.id',
				applicationCategory: 'ProductivityApplication',
				operatingSystem: 'Web',
				inLanguage: 'id',
				description:
					'Aplikasi goal tracker dan manajemen target harian untuk menyusun milestone, kolaborasi tim kecil, jurnal progres, papan Kanban, dan pengingat email terjadwal.',
				offers: {
					'@type': 'Offer',
					price: '0',
					priceCurrency: 'IDR'
				}
			},
			{
				'@type': 'FAQPage',
				mainEntity: faqs.map((item) => ({
					'@type': 'Question',
					name: item.question,
					acceptedAnswer: {
						'@type': 'Answer',
						text: item.answer
					}
				}))
			}
		]
	}).replaceAll('<', '\\u003c');

	const jsonLdTag = `<script type="application/ld+json">${structuredData}<` + `/script>`;
</script>

<svelte:head>
	<title>DAILYA — Daily Clarity for Meaningful Goals</title>
	<meta
		name="description"
		content="DAILYA adalah aplikasi goal tracker untuk menyusun milestone, kolaborasi target bersama teman, papan Kanban, jurnal progres, dan pengingat email terjadwal."
	/>
	<meta
		name="keywords"
		content="goal tracker indonesia, pelacak target, manajemen target harian, milestone tracker, kanban target, aplikasi produktivitas, dailya"
	/>
	<meta name="robots" content="index, follow" />
	<link rel="canonical" href="https://dailya.my.id/" />

	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="DAILYA" />
	<meta property="og:locale" content="id_ID" />
	<meta property="og:url" content="https://dailya.my.id/" />
	<meta property="og:title" content="DAILYA — Daily Clarity for Meaningful Goals" />
	<meta
		property="og:description"
		content="Ubah target besar menjadi ritme harian. Susun milestone, kolaborasi bersama teman, pantau di Kanban, dan terima pengingat email terjadwal."
	/>
	<meta property="og:image" content="https://dailya.my.id/og-image.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="DAILYA — Daily Clarity for Meaningful Goals" />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="DAILYA — Daily Clarity for Meaningful Goals" />
	<meta
		name="twitter:description"
		content="Aplikasi goal tracker untuk menyusun milestone, berkolaborasi dengan teman, dan menjaga konsistensi eksekusi harian."
	/>
	<meta name="twitter:image" content="https://dailya.my.id/og-image.png" />

	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html jsonLdTag}
</svelte:head>

<div class="min-h-screen overflow-hidden bg-background text-foreground">
	<div
		class="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[680px] bg-[radial-gradient(circle_at_50%_-10%,oklch(0.96_0_0),transparent_65%)]"
	></div>

	<header class="relative z-20 border-b border-border/60 bg-background/80 backdrop-blur-xl">
		<div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 lg:px-8">
			<a href={resolve('/')} class="flex items-center gap-2.5 font-semibold tracking-tight">
				<DayliaLogo class="size-7" />
				<span>DAILYA</span>
			</a>

			<nav class="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
				<a
					class="transition-colors hover:text-foreground"
					href="#cara-kerja"
					onclick={(e) => scrollToSection(e, '#cara-kerja')}
				>
					Cara kerja
				</a>
				<a
					class="transition-colors hover:text-foreground"
					href="#fitur"
					onclick={(e) => scrollToSection(e, '#fitur')}
				>
					Fitur
				</a>
				<a
					class="transition-colors hover:text-foreground"
					href="#faq"
					onclick={(e) => scrollToSection(e, '#faq')}
				>
					FAQ
				</a>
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
				DAILYA · Daily execution, lasting progress
			</div>

			<h1
				class="mx-auto max-w-4xl text-4xl leading-[1.08] font-semibold tracking-[-0.045em] sm:text-6xl lg:text-7xl"
			>
				Ubah target besar menjadi <span class="text-muted-foreground">ritme harian.</span>
			</h1>

			<p class="mx-auto mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
				DAILYA membantu kamu menyusun milestone, berkolaborasi dengan teman, dan menjaga konsistensi
				setiap hari tanpa sistem yang rumit.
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

		<section class="mx-auto max-w-5xl px-5 lg:px-8" aria-label="Preview DAILYA">
			<div
				class="rounded-2xl border border-border/80 bg-card p-2 shadow-2xl shadow-black/[0.08] sm:p-3"
			>
				<div class="overflow-hidden rounded-xl border border-border bg-muted/25">
					<div class="flex h-11 items-center justify-between border-b bg-background px-4 sm:px-5">
						<div class="flex items-center gap-3">
							<div class="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
								<span class="size-2.5 rounded-full bg-rose-400/80"></span>
								<span class="size-2.5 rounded-full bg-amber-400/80"></span>
								<span class="size-2.5 rounded-full bg-emerald-400/80"></span>
							</div>
							<div class="flex items-center gap-2 text-xs font-semibold">
								<DayliaLogo class="size-4" />
								DAILYA
							</div>
						</div>
						<div class="hidden items-center gap-3 text-[11px] text-muted-foreground sm:flex">
							<span class="font-medium text-foreground">Dashboard</span>
							<span>Kolaborasi</span>
							<span>Pengingat</span>
							<span class="size-6 rounded-full bg-primary/15"></span>
						</div>
						<span class="size-6 rounded-full bg-primary/15 sm:hidden"></span>
					</div>

					<div class="grid gap-5 p-5 sm:grid-cols-[1fr_1.6fr] sm:p-8">
						<div class="space-y-4 text-left">
							<div>
								<p class="text-xs text-muted-foreground capitalize">{formattedDate}</p>
								<h2 class="mt-1 text-xl font-semibold tracking-tight">{greeting}, Raka</h2>
							</div>

							<div class="rounded-xl border bg-background p-4 shadow-xs">
								<div class="flex items-center justify-between">
									<span class="text-xs font-medium">Progress keseluruhan</span>
									<Gauge size={15} class="text-primary" />
								</div>
								<div class="mt-3 flex items-end justify-between">
									<span class="text-3xl font-semibold tracking-tight tabular-nums">
										{previewReady ? overallProgress : 0}%
									</span>
									<span class="text-xs font-medium text-emerald-600 dark:text-emerald-400">
										+12% bulan ini
									</span>
								</div>
								<div class="mt-3 h-2 overflow-hidden rounded-full bg-muted">
									<div
										class="h-2 rounded-full bg-primary transition-all duration-700 ease-out"
										style={`width: ${previewReady ? overallProgress : 0}%`}
									></div>
								</div>
							</div>

							<div class="rounded-xl border bg-background p-4 shadow-xs">
								<div class="flex items-center justify-between">
									<span class="text-xs font-medium">Fokus hari ini</span>
									<span class="text-[11px] text-muted-foreground">
										{doneFocusCount} dari {focusTasks.length} selesai
									</span>
								</div>
								<div class="mt-3 space-y-2.5 text-xs">
									{#each focusTasks as task (task.id)}
										<button
											type="button"
											onclick={() => (task.done = !task.done)}
											class="flex w-full items-center gap-2 rounded-md py-0.5 text-left transition-colors hover:text-foreground"
										>
											{#if task.done}
												<CircleCheck size={15} class="shrink-0 text-primary" />
												<span class="text-muted-foreground line-through">{task.label}</span>
											{:else}
												<span
													class="size-[15px] shrink-0 rounded-full border border-muted-foreground/50"
												></span>
												<span>{task.label}</span>
											{/if}
										</button>
									{/each}
								</div>
							</div>
						</div>

						<div class="rounded-xl border bg-background p-4 text-left shadow-xs sm:p-5">
							<div class="flex items-center justify-between">
								<div>
									<p class="text-xs text-muted-foreground">Tujuan aktif</p>
									<h3 class="mt-1 font-semibold">Perjalanan tahun ini</h3>
								</div>
								<span class="rounded-md border px-2 py-1 text-[11px] text-muted-foreground">
									+ Tambah
								</span>
							</div>

							<div class="mt-5 space-y-3.5">
								{#each previewGoals as goal, idx (goal.name)}
									<div class="rounded-lg border p-3 transition-colors hover:border-primary/40">
										<div class="flex flex-wrap items-center justify-between gap-2 text-xs">
											<div class="flex items-center gap-2">
												<span class="font-medium">{goal.name}</span>
												{#if goal.shared}
													<span
														class="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary"
													>
														{goal.shared}
													</span>
												{/if}
											</div>
											<span class="font-medium text-muted-foreground tabular-nums">
												{goal.progress}
											</span>
										</div>
										<div class="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
											<div
												class="h-1.5 rounded-full bg-primary transition-all duration-1000 ease-out"
												style={`width: ${previewReady ? goal.progress : '0%'}; transition-delay: ${idx * 150}ms`}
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
				<p class="text-sm font-medium text-primary">Dirancang untuk konsistensi harian</p>
				<h2 class="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
					Fokus pada eksekusi.<br />
					<span class="text-muted-foreground">Hasil akan mengikuti.</span>
				</h2>
			</div>

			<div class="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<div class="rounded-2xl border bg-card p-6">
					<div
						class="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
					>
						<Target size={19} />
					</div>
					<h3 class="mt-5 font-semibold">Milestone & Langkah Terarah</h3>
					<p class="mt-2 text-sm leading-6 text-muted-foreground">
						Pecah target besar menjadi milestone kecil dengan checklist langkah dan progress bar
						otomatis.
					</p>
				</div>

				<div class="rounded-2xl border bg-card p-6">
					<div
						class="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
					>
						<Users size={19} />
					</div>
					<h3 class="mt-5 font-semibold">Kolaborasi Bareng Teman</h3>
					<p class="mt-2 text-sm leading-6 text-muted-foreground">
						Undang teman lewat email atau link undangan untuk mengerjakan dan menyelesaikan target
						bersama.
					</p>
				</div>

				<div class="rounded-2xl border bg-card p-6">
					<div
						class="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
					>
						<Kanban size={19} />
					</div>
					<h3 class="mt-5 font-semibold">Kanban & Grid Dashboard</h3>
					<p class="mt-2 text-sm leading-6 text-muted-foreground">
						Pantau semua target dengan cepat, cari berdasarkan kategori, dan geser kartu antar kolom
						status.
					</p>
				</div>

				<div class="rounded-2xl border bg-card p-6">
					<div
						class="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
					>
						<BookOpen size={19} />
					</div>
					<h3 class="mt-5 font-semibold">Jurnal Progres Harian</h3>
					<p class="mt-2 text-sm leading-6 text-muted-foreground">
						Catat perkembangan, hambatan, dan langkah berikutnya agar setiap target selalu
						terevaluasi.
					</p>
				</div>

				<div class="rounded-2xl border bg-card p-6">
					<div
						class="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
					>
						<Mail size={19} />
					</div>
					<h3 class="mt-5 font-semibold">Pengingat Asisten Pribadi</h3>
					<p class="mt-2 text-sm leading-6 text-muted-foreground">
						Kirim ringkasan milestone, langkah tersisa, dan hitung mundur tenggat langsung ke
						emailmu.
					</p>
				</div>

				<div class="rounded-2xl border bg-card p-6">
					<div
						class="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
					>
						<CalendarPlus size={19} />
					</div>
					<h3 class="mt-5 font-semibold">Sinkronisasi Google Calendar</h3>
					<p class="mt-2 text-sm leading-6 text-muted-foreground">
						Tambahkan tenggat target dan milestone ke Google Calendar atau unduh file .ics dalam
						satu klik.
					</p>
				</div>
			</div>
		</section>

		<section id="cara-kerja" class="border-y bg-muted/35">
			<div
				class="mx-auto grid max-w-6xl gap-12 px-5 py-24 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-28"
			>
				<div>
					<p class="text-sm font-medium text-primary">Alur kerja DAILYA</p>
					<h2 class="mt-3 max-w-md text-3xl font-semibold tracking-tight sm:text-4xl">
						Konsistensi lahir dari kejelasan setiap hari.
					</h2>
					<p class="mt-5 max-w-md leading-7 text-muted-foreground">
						Tidak perlu sistem yang rumit. Mulai dari satu target yang berarti, lalu biarkan DAILYA
						menjaga ritme harianmu tetap terarah.
					</p>
					<a
						href={resolve('/(auth)/register')}
						class="mt-7 inline-flex items-center gap-2 text-sm font-medium underline-offset-4 hover:underline"
					>
						Mulai di DAILYA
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
					Siap membangun ritme harianmu bersama DAILYA?
				</h2>
				<p class="mt-4 text-background/70">
					Mulai hari ini secara gratis satu langkah terukur setiap hari membawa perubahan besar.
				</p>
				<Button
					href={resolve('/(auth)/register')}
					variant="secondary"
					size="lg"
					class="mt-8 inline-flex items-center gap-2"
				>
					Mulai gratis sekarang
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
				<DayliaLogo class="size-5" />
				DAILYA
			</div>
			<p>© 2026 DAILYA. Daily clarity for meaningful goals.</p>
		</div>
	</footer>
</div>
