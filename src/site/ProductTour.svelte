<script lang="ts">
  // Master UI "Product tour" block: tabs for the four areas of the app, each with a real screen in a window frame.
  import Tabs from './ui/Tabs.svelte'

  type Area = { value: string; label: string; title: string; text: string; points: string[]; address: string; src: string; alt: string; width: number; height: number; srcset?: string }
  let { areas }: { areas: Area[] } = $props()
</script>

<Tabs tabs={areas} aria-label="The four areas of A.F.A." class="self-center" panelClass="w-full">
  {#snippet panel(tab)}
    {@const a = areas.find((x) => x.value === tab.value)!}
    <div class="grid gap-2xl items-center grid-cols(5)@container(--5xl) pt-xl">
      <div class="flex flex-col gap-md grid-col-span(2)@container(--5xl)">
        <h3 class="heading heading-lg">{a.title}</h3>
        <p class="lead m(0)">{a.text}</p>
        <ul class="bullets bullets-check">
          {#each a.points as p}<li class="bullets-item">{p}</li>{/each}
        </ul>
      </div>
      <figure class="window m(0) grid-col-span(3)@container(--5xl)">
        <div class="window-bar">
          <span class="window-controls" aria-hidden="true"></span>
          <span class="window-address">{a.address}</span>
        </div>
        <div class="window-body">
          <img class="block w-full h-auto" src={a.src} srcset={a.srcset} sizes="(min-width: 1040px) 620px, 100vw" alt={a.alt} width={a.width} height={a.height} loading="lazy" decoding="async" />
        </div>
      </figure>
    </div>
  {/snippet}
</Tabs>
