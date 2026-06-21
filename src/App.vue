<script setup>
import { ref, onMounted } from "vue";
import fetchNui from "@utils/fetchNui";
import registerTheme from "@utils/registerTheme";
import { theme } from "@stores/theme";
import { useNuiEvent } from "@composables/useNuiEvent";
import { iconCategories } from "@data/icons";
import Circle from "@icons/Circle.vue";

const open = ref(false);
const valid = ref(false);
const options = ref([]);

const validIcons = new Set(
  Object.values(iconCategories).flatMap((category) => category.icons),
);

function resolveIcon(value) {
  if (typeof value !== "string") return;
  const tokens = value.trim().split(/\s+/).filter(Boolean);
  let style;
  let icon;
  for (const token of tokens) {
    if (!style && (token === "bi-stroke" || token === "bi-solid")) {
      style = token;
    } else if (!icon && token.startsWith("bi-")) {
      const name = token.slice(3);
      if (validIcons.has(name)) icon = token;
    }
  }
  return icon ? (style ? `${style} ${icon}` : icon) : undefined;
}

useNuiEvent("visible", (payload) => {
  open.value = !!payload?.state;
  if (!payload?.state) {
    options.value = [];
    valid.value = false;
  }
});

useNuiEvent("leftTarget", () => {
  options.value = [];
  valid.value = false;
});

useNuiEvent("setTarget", (payload) => {
  const list = [];

  if (payload?.options) {
    for (const targetType in payload.options) {
      const group = payload.options[targetType];
      group?.forEach((option, index) => {
        if (option.hide) return;
        list.push({
          ...option,
          icon: resolveIcon(option.icon),
          targetType,
          targetId: index + 1,
        });
      });
    }
  }

  if (payload?.zones) {
    payload.zones.forEach((zone, zoneIndex) => {
      zone?.forEach((option, index) => {
        if (option.hide) return;
        list.push({
          ...option,
          icon: resolveIcon(option.icon),
          targetType: "zones",
          targetId: index + 1,
          zoneId: zoneIndex + 1,
        });
      });
    });
  }

  options.value = list;
  valid.value = list.length > 0;
});

function select(index) {
  const option = options.value[index];
  if (!option) return;
  fetchNui("select", [option.targetType, option.targetId, option.zoneId]);
  open.value = false;
  valid.value = false;
}

function optionHtml(option) {
  return option.legend
    ? `<strong>${option.label}</strong><br/><span class="text-xs opacity-60 transition-opacity group-hover:opacity-80">${option.legend}</span>`
    : option.label;
}

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
  });
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <div class="relative">
      <Transition name="fade">
        <div v-if="open" class="!duration-150">
          <div
            :class="[
              'absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 transition-opacity',
              valid ? 'opacity-0' : 'opacity-100',
            ]"
          >
            <Circle class="size-4 drop-shadow-light" />
          </div>
          <div
            :class="[
              'absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 transition-opacity',
              valid ? 'opacity-100' : 'opacity-0',
            ]"
          >
            <Circle
              :class="[
                'size-4 drop-shadow-light',
                theme.grayscale ? 'text-neutral-300' : 'text-main',
              ]"
            />
          </div>
        </div>
      </Transition>

      <Transition name="fade" appear>
        <div
          v-if="open && options.length > 0"
          class="absolute top-0 left-full ml-6 -mt-3.5 flex flex-col items-start gap-1"
        >
          <div
            v-for="(option, index) in options"
            :key="index"
            class="relative bg-default bg-opacity-60 ring-1 rounded-md text-sm py-1.5 px-3 flex items-start gap-2 overflow-hidden before:content-[''] before:absolute before:top-0 before:left-0 before:w-full before:h-full text-white/80 hover:text-white group transition"
            :class="
              theme.grayscale
                ? 'ring-black/50 before:bg-black/75 hover:text-from'
                : 'ring-main/75 before:bg-main/10 hover:ring-main hover:text-mainText'
            "
            @click="select(index)"
          >
            <div
              class="absolute top-0 left-0 w-full h-full z-0 pointer-events-none opacity-50"
            >
              <div
                :class="[
                  'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
                  theme.grayscale
                    ? 'bg-shadow-circle-grayscale'
                    : 'bg-shadow-circle',
                ]"
              ></div>
              <div
                :class="[
                  'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
                  theme.grayscale
                    ? 'bg-shadow-circle-grayscale'
                    : 'bg-shadow-circle',
                ]"
              ></div>
              <div
                :class="[
                  'absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40',
                  theme.grayscale
                    ? 'bg-shadow-circle-grayscale'
                    : 'bg-shadow-circle',
                ]"
              ></div>
              <div
                :class="[
                  'absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20',
                  theme.grayscale
                    ? 'bg-shadow-circle-grayscale'
                    : 'bg-shadow-circle',
                ]"
              ></div>
            </div>
            <div
              :class="[
                'absolute top-0 left-0 size-full opacity-0 transition-opacity group-hover:opacity-100',
                theme.grayscale ? 'bg-white' : 'bg-main',
              ]"
            ></div>
            <i
              v-if="option.icon"
              :class="['relative text-xs leading-4 opacity-75', option.icon]"
            ></i>
            <div
              class="relative leading-4 truncate"
              v-html="optionHtml(option)"
            ></div>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>
