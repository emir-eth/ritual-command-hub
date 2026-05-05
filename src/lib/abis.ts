export const ritualGMAbi = [
  {
    type: "function",
    name: "gmCount",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "gnCount",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "sendGM",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },
  {
    type: "function",
    name: "sendGN",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },
  {
    type: "event",
    name: "GMSent",
    inputs: [
      { name: "user", type: "address", indexed: true },
      { name: "newTotal", type: "uint256", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "GNSent",
    inputs: [
      { name: "user", type: "address", indexed: true },
      { name: "newTotal", type: "uint256", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
] as const;

export const ritualWenAbi = [
  {
    type: "function",
    name: "wenCount",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "gRitualCount",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "totalWen",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "totalGRitual",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "sendWen",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },
  {
    type: "function",
    name: "sendGRitual",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },
  {
    type: "event",
    name: "WenSent",
    inputs: [
      { name: "user", type: "address", indexed: true },
      { name: "userCount", type: "uint256", indexed: false },
      { name: "totalCount", type: "uint256", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "GRitualSent",
    inputs: [
      { name: "user", type: "address", indexed: true },
      { name: "userCount", type: "uint256", indexed: false },
      { name: "totalCount", type: "uint256", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
] as const;

export const ritualGuestbookAbi = [
  {
    type: "function",
    name: "messageCount",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "getMessage",
    stateMutability: "view",
    inputs: [{ name: "index", type: "uint256" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "author", type: "address" },
          { name: "text", type: "string" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "getMessagesSlice",
    stateMutability: "view",
    inputs: [
      { name: "endIndex", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [
      {
        name: "out",
        type: "tuple[]",
        components: [
          { name: "author", type: "address" },
          { name: "text", type: "string" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "writeMessage",
    stateMutability: "nonpayable",
    inputs: [{ name: "text", type: "string" }],
    outputs: [],
  },
  {
    type: "event",
    name: "MessageWritten",
    inputs: [
      { name: "author", type: "address", indexed: true },
      { name: "index", type: "uint256", indexed: true },
      { name: "text", type: "string", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
] as const;

export const simpleFactoryAbi = [
  {
    type: "function",
    name: "deploySimple",
    stateMutability: "nonpayable",
    inputs: [{ name: "label", type: "string" }],
    outputs: [{ name: "instance", type: "address" }],
  },
  {
    type: "event",
    name: "ContractDeployed",
    inputs: [
      { name: "deployer", type: "address", indexed: true },
      { name: "instance", type: "address", indexed: true },
      { name: "label", type: "string", indexed: false },
    ],
  },
] as const;

export const simpleOwnedAbi = [
  {
    type: "function",
    name: "owner",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },
  {
    type: "function",
    name: "label",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "string" }],
  },
  {
    type: "function",
    name: "ping",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },
  {
    type: "function",
    name: "setLabel",
    stateMutability: "nonpayable",
    inputs: [{ name: "newLabel", type: "string" }],
    outputs: [],
  },
  {
    type: "event",
    name: "Ping",
    inputs: [
      { name: "caller", type: "address", indexed: true },
      { name: "message", type: "string", indexed: false },
    ],
  },
] as const;

export const ritualAIActionLogAbi = [
  {
    type: "function",
    name: "logAIAction",
    stateMutability: "nonpayable",
    inputs: [
      { name: "actionType", type: "string" },
      { name: "prompt", type: "string" },
      { name: "result", type: "string" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "actionCount",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "getActionsSlice",
    stateMutability: "view",
    inputs: [
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [
      {
        name: "out",
        type: "tuple[]",
        components: [
          { name: "user", type: "address" },
          { name: "actionType", type: "string" },
          { name: "prompt", type: "string" },
          { name: "result", type: "string" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },
  {
    type: "event",
    name: "AIActionLogged",
    inputs: [
      { name: "user", type: "address", indexed: true },
      { name: "actionType", type: "string", indexed: false },
      { name: "prompt", type: "string", indexed: false },
      { name: "result", type: "string", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
] as const;

export const activityDecodeAbi = [
  ...ritualGMAbi,
  ...ritualWenAbi,
  ...ritualGuestbookAbi,
  ...simpleFactoryAbi,
  ...ritualAIActionLogAbi,
] as const;
