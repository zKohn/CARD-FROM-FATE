export interface LegalSection {
  title: string;
  items: string[];
}

export const LEGAL_CONFIG = {
  gameName: 'Card From Fate',
  version: 'v1.0.0.0',
  ageRating: '12+',
  businessModel: 'Gratuito com futuras expansões (DLCs) e itens de conteúdo fixo (sem loot boxes pagas)',
  effectiveDate: '05/12/2026',
  // Preencha antes da publicação nas lojas ou site próprio (Pessoa Física / sem CNPJ)
  // DICA JURÍDICA (Google Play / Steam): Contas Pessoa Física com monetização ("Trader") exibem endereço de contato na loja; utilize Caixa Postal ou endereço comercial virtual para proteger seu endereço residencial.
  controllerName: 'zKohn_Games',
  controllerStatus: 'Desenvolvedor Independente (Pessoa Física — Brasil)',
  supportEmail: '[SEU-EMAIL-DE-SUPORTE@DOMINIO.COM]',
  publicPrivacyPath: './privacidade.html',
  dpoNotice:
    'Para solicitações sobre privacidade, LGPD (Art. 18) ou reembolsos, entre em contato pelo e-mail de suporte informado acima.',
  platforms: ['Web (Site Próprio)', 'Steam', 'Google Play']
} as const;

export const PRIVACY_POLICY_SECTIONS: LegalSection[] = [
  {
    title: '1. Controlador dos Dados (Pessoa Física)',
    items: [
      `Controlador responsável pelo tratamento: ${LEGAL_CONFIG.controllerName} (${LEGAL_CONFIG.controllerStatus}).`,
      `Canal direto do Titular / Encarregado (LGPD Art. 41): ${LEGAL_CONFIG.supportEmail}.`,
      `Este documento aplica-se à versão Web, bem como às distribuições futuras na Steam e Google Play, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD) e o Marco Civil da Internet (Lei nº 12.965/2014).`
    ]
  },
  {
    title: '2. Princípio da Minimização e Dados Armazenados',
    items: [
      'Na versão atual, o Card From Fate funciona localmente no dispositivo do usuário e NÃO mantém servidor próprio, login obrigatório, rastreadores publicitários ou coleta remota de dados.',
      'São armazenados apenas localmente (via localStorage) os dados estritamente necessários para a execução do jogo: nome/apelido do mago (opcional), configurações visuais do avatar, progresso da aventura (patente, XP, gemas, grimórios, masmorras vencidas), partida em andamento, preferências de acessibilidade/áudio/CRT e registro do seu aceite legal.',
      'Não coletamos nem solicitamos CPF, RG, endereço residencial, telefone, biometria ou dados sensíveis dentro do jogo.'
    ]
  },
  {
    title: '3. Serviços de Terceiros e Requisições Técnicas',
    items: [
      'Versão Web — Fontes externas: a interface carrega tipografias pelo serviço Google Fonts (fonts.googleapis.com / fonts.gstatic.com). Ao carregar a página online, o navegador realiza uma requisição técnica ao Google envolvendo seu endereço IP e cabeçalhos de navegador.',
      'Steam e Google Play: ao baixar ou realizar eventuais compras futuras nessas plataformas, Valve Corporation (Steam) e Google LLC (Google Play) tratam dados de conta, pagamento e conquistas como controladores independentes sob suas próprias políticas de privacidade.'
    ]
  },
  {
    title: '4. Classificação Indicativa (12+), Menores e ECA Digital (Lei nº 15.211/2025)',
    items: [
      'O jogo possui classificação indicativa sugerida 12+ (combate tático estilizado por cartas e fantasia arcana), nos termos do Marco Legal dos Jogos Eletrônicos (Lei nº 14.852/2024).',
      'Em estrito cumprimento ao Art. 14 da LGPD e ao Art. 20 da Lei nº 15.211/2025 (ECA Digital), o jogo NÃO coleta intencionalmente dados de crianças menores de 12 anos e NÃO comercializa caixas de recompensa aleatórias pagas (loot boxes / gacha pago). Todos os baús de masmorra são recompensas estritamente gratuitas de progressão.',
      'Eventuais aquisições futuras de expansões (DLCs) ou itens digitais por adolescentes menores de 18 anos devem ocorrer exclusivamente com ciência e autorização dos pais ou responsáveis legais.'
    ]
  },
  {
    title: '5. Direitos do Titular (Art. 18 da LGPD) e Retenção',
    items: [
      'Os dados locais permanecem apenas no seu dispositivo até que você apague o progresso ou limpe o armazenamento do navegador.',
      'Você pode exercer diretamente nesta Central de Privacidade os direitos de: confirmação e acesso (visualizar o inventário de dados salvos), portabilidade (exportar arquivo JSON) e eliminação imediata (apagar todos os dados locais).'
    ]
  }
];

export const TERMS_OF_SERVICE_SECTIONS: LegalSection[] = [
  {
    title: '1. Aceitação e Licença de Uso',
    items: [
      `Ao acessar ou jogar ${LEGAL_CONFIG.gameName}, você concorda com estes Termos de Serviço e com a Política de Privacidade.`,
      'É concedida uma licença pessoal, não exclusiva, intransferível e revogável para uso recreativo não comercial do jogo nas plataformas autorizadas (Web, Steam e Google Play).'
    ]
  },
  {
    title: '2. Modelo de Acesso, Ausência de Jogos de Azar e Vedação a Loot Boxes Pagas',
    items: [
      'O jogo base é gratuito para jogar. Conteúdos adicionais opcionais ou expansões (DLCs) poderão ser ofertados futuramente sempre de forma determinística e transparente, sem mecânicas de caixas misteriosas pagas (loot boxes), em respeito à Lei nº 15.211/2025.',
      'Declaração de Classificação (IARC / ClassInd / Steam): Card From Fate utiliza combinações táticas de cartas apenas como sistema matemático de feitiços de RPG. NÃO existem apostas, cassino simulado, compra de fichas nem conversão ou saque de moedas virtuais (Ouro e Gemas de Mana) em dinheiro real.'
    ]
  },
  {
    title: '3. Conduta e Limitações de Uso',
    items: [
      'É proibido explorar vulnerabilidades em sistemas de pagamento de lojas, distribuir cópias não autorizadas do código/arte ou utilizar a marca do jogo para fins comerciais sem autorização prévia.',
      'Como o progresso atual é salvo localmente no dispositivo, a limpeza de cache/dados do navegador ou desinstalação do aplicativo pode apagar o progresso salvo, recomendando-se o uso da função de backup/exportação JSON antes de formatar ou trocar de aparelho.'
    ]
  },
  {
    title: '4. Propriedade Intelectual e Limitação de Responsabilidade',
    items: [
      `Todo o código-fonte original, mecânicas, ilustrações vetoriais, avatares, textos e universo ficcional pertencem a ${LEGAL_CONFIG.controllerName}.`,
      'Na máxima extensão permitida pela legislação brasileira (incluindo o Código de Defesa do Consumidor), o jogo é fornecido no estado em que se encontra, com melhorias contínuas de estabilidade e acessibilidade.'
    ]
  }
];

export const COOKIES_NOTICE_SECTIONS: LegalSection[] = [
  {
    title: '1. Ausência de Cookies de Rastreamento e Publicidade',
    items: [
      'O Card From Fate NÃO utiliza cookies de publicidade comportamental, pixels de terceiros ou ferramentas de analytics.',
      'Utilizamos exclusivamente armazenamento local do navegador (localStorage) para funcionalidades técnicas essenciais: salvar seu progresso, preferências de áudio/CRT/velocidade e registrar sua escolha neste aviso.'
    ]
  },
  {
    title: '2. Recursos Externos na Versão Web',
    items: [
      'Caso utilize a versão Web conectada à internet, o carregamento de fontes via Google Fonts realiza conexão técnica padrão HTTP/HTTPS.',
      'Você pode gerenciar, exportar ou apagar todo o armazenamento local a qualquer momento na aba "Meus Dados & LGPD".'
    ]
  }
];

export const REFUND_POLICY_SECTIONS: LegalSection[] = [
  {
    title: '1. Versão Gratuita e Compras Futuras',
    items: [
      'O acesso básico ao jogo é gratuito e não gera cobranças automáticas.',
      'Quando futuras expansões (DLCs) ou compras no aplicativo estiverem disponíveis, os pedidos de reembolso seguirão a plataforma onde a transação foi realizada:'
    ]
  },
  {
    title: '2. Steam (Valve)',
    items: [
      'Compras feitas pela Steam seguem a Política de Reembolso oficial da Valve: solicitação pelo Suporte Steam em até 14 dias após a compra, desde que o tempo de jogo seja inferior a 2 horas (ou conforme regras específicas da loja para DLCs e pacotes).'
    ]
  },
  {
    title: '3. Google Play (Android)',
    items: [
      'Compras dentro do aplicativo ou downloads pagos via Google Play seguem as regras oficiais do Google Play (solicitação direta na conta Google Play, geralmente em até 48 horas para compras acidentais ou não entregues).'
    ]
  },
  {
    title: '4. Site Próprio (Direito de Arrependimento — CDC Art. 49)',
    items: [
      `Para compras digitais realizadas diretamente em site próprio, o consumidor brasileiro tem direito de arrependimento e reembolso integral em até 7 (sete) dias corridos a contar da aquisição ou disponibilização do acesso, mediante solicitação para ${LEGAL_CONFIG.supportEmail}.`
    ]
  }
];

export type LgpdRequestType =
  | 'access'
  | 'portability'
  | 'deletion'
  | 'correction'
  | 'refund_support';

export const LGPD_REQUEST_OPTIONS: { id: LgpdRequestType; label: string }[] = [
  { id: 'access', label: 'Confirmação e Acesso aos Dados (Art. 18, I e II)' },
  { id: 'portability', label: 'Portabilidade de Progresso (Art. 18, V)' },
  { id: 'deletion', label: 'Eliminação de Dados Locais (Art. 18, VI)' },
  { id: 'correction', label: 'Correção de Dados (Art. 18, III)' },
  { id: 'refund_support', label: 'Dúvida Legal, Suporte ou Reembolso' }
];
