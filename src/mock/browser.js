import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const RESOURCE_NAME = "ox_target";
  const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.atmus.dev.br/background.jpg";
  const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";
  const nativeFetch = window.fetch.bind(window);

  const fixture = {
    options: {
      vehicle: [
        {
          label: "Verificar veículo",
          // legend: "Consultar as informações disponíveis",
          icon: "atm-search-02",
        },
        {
          label: "Abrir porta-malas",
          // legend: "Acessar o compartimento traseiro",
          // icon: "atm-car-05",
        },
      ],
      player: [
        {
          label: "Revistar",
          legend: "Verificar os itens do jogador",
          icon: "atm-user-02",
        },
      ],
    },
    zones: [
      [
        {
          label: "Acessar banco",
          legend: "Abrir serviços bancários",
          // icon: "atm-bank",
        },
      ],
    ],
  };

  const json = (data) =>
    new Response(JSON.stringify(data), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });

  const emit = (event, payload = {}) => {
    window.postMessage({ event, ...payload }, "*");
  };

  window.GetParentResourceName = () => RESOURCE_NAME;

  window.fetch = async (input, init) => {
    const url = new URL(
      typeof input === "string" ? input : input.url,
      window.location.href,
    );
    const isNuiRequest = [RESOURCE_NAME, "vrp", "nui-fallback"].includes(
      url.hostname,
    );

    if (!isNuiRequest) return nativeFetch(input, init);

    const callback = url.pathname.slice(1);

    if (url.hostname === "vrp" && callback === "Theme") {
      try {
        const response = await nativeFetch(THEME_URL);
        if (response.ok) return response;
      } catch (error) {
        console.warn("[mock] Não foi possível carregar o tema remoto.", error);
      }

      return json({ main: "#7838ff", mainText: "#ffffff" });
    }

    if (callback === "select") {
      const body = init?.body ? JSON.parse(init.body) : {};
      console.info("[mock] Opção selecionada:", body);
    }

    return json({});
  };

  Object.assign(document.body.style, {
    backgroundImage: `linear-gradient(rgb(5 2 12 / 35%), rgb(5 2 12 / 35%)), url("${BACKGROUND_URL}")`,
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    backgroundSize: "cover",
  });

  let favicon = document.querySelector('link[rel="icon"]');
  if (!favicon) {
    favicon = document.createElement("link");
    favicon.rel = "icon";
    document.head.appendChild(favicon);
  }
  favicon.href = FAVICON_URL;

  window.nui = {
    emit,
    fixture,
    show: () => emit("visible", { state: true }),
    hide: () => emit("visible", { state: false }),
    setTarget: (payload = fixture) => emit("setTarget", payload),
    leftTarget: () => emit("leftTarget"),
    reset: () => {
      emit("leftTarget");
      emit("visible", { state: true });
      emit("setTarget", fixture);
    },
  };

  window.setTimeout(() => {
    window.nui.show();
    window.nui.setTarget();
  }, 0);
}
