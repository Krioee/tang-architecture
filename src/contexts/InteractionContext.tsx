import { createContext, useContext, useReducer, ReactNode, useCallback } from 'react';

// 交互状态类型定义
export interface InteractionState {
    activeTerm: string | null;
    hoveredTerm: string | null;
    modalOpen: boolean;
    modalContent: ModalContent | null;
    aiChatDrawerOpen: boolean;
}

export interface ModalContent {
    term: string;
    title: string;
    description: string;
    technicalDetails?: string[];
    imageUrl?: string;
}

export interface InteractionAction {
    type:
    | 'SET_HOVERED_TERM'
    | 'SET_ACTIVE_TERM'
    | 'SET_AI_CHAT_DRAWER_OPEN'
    | 'OPEN_MODAL'
    | 'CLOSE_MODAL'
    | 'RESET';
    payload?: string | ModalContent | boolean;
}

// 初始状态
const initialState: InteractionState = {
    activeTerm: null,
    hoveredTerm: null,
    modalOpen: false,
    modalContent: null,
    aiChatDrawerOpen: false,
};

// Reducer函数
function interactionReducer(state: InteractionState, action: InteractionAction): InteractionState {
    switch (action.type) {
        case 'SET_HOVERED_TERM':
            return {
                ...state,
                hoveredTerm: typeof action.payload === 'string' ? action.payload : null,
            };
        case 'SET_ACTIVE_TERM':
            return {
                ...state,
                activeTerm: typeof action.payload === 'string' ? action.payload : null,
            };
        case 'SET_AI_CHAT_DRAWER_OPEN':
            return {
                ...state,
                aiChatDrawerOpen: typeof action.payload === 'boolean' ? action.payload : false,
            };
        case 'OPEN_MODAL':
            return {
                ...state,
                modalOpen: true,
                modalContent: typeof action.payload === 'object' && action.payload !== null ? action.payload as ModalContent : null,
            };
        case 'CLOSE_MODAL':
            return {
                ...state,
                modalOpen: false,
                modalContent: null,
                activeTerm: null,
            };
        case 'RESET':
            return initialState;
        default:
            return state;
    }
}

// Context类型
interface InteractionContextType {
    state: InteractionState;
    dispatch: React.Dispatch<InteractionAction>;
    setHoveredTerm: (term: string | null) => void;
    setActiveTerm: (term: string | null) => void;
    setAIChatDrawerOpen: (open: boolean) => void;
    openModal: (content: ModalContent) => void;
    closeModal: () => void;
}

// 创建Context
const InteractionContext = createContext<InteractionContextType | undefined>(undefined);

// Provider组件
export function InteractionProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(interactionReducer, initialState);

    const setHoveredTerm = useCallback((term: string | null) => {
        dispatch({ type: 'SET_HOVERED_TERM', payload: term });
    }, []);

    const setActiveTerm = useCallback((term: string | null) => {
        dispatch({ type: 'SET_ACTIVE_TERM', payload: term });
    }, []);

    const setAIChatDrawerOpen = useCallback((open: boolean) => {
        dispatch({ type: 'SET_AI_CHAT_DRAWER_OPEN', payload: open });
    }, []);

    const openModal = useCallback((content: ModalContent) => {
        dispatch({ type: 'OPEN_MODAL', payload: content });
    }, []);

    const closeModal = useCallback(() => {
        dispatch({ type: 'CLOSE_MODAL' });
    }, []);

    return (
        <InteractionContext.Provider
            value={{
                state,
                dispatch,
                setHoveredTerm,
                setActiveTerm,
                setAIChatDrawerOpen,
                openModal,
                closeModal,
            }}
        >
            {children}
        </InteractionContext.Provider>
    );
}

// 自定义Hook使用Context
export function useInteraction() {
    const context = useContext(InteractionContext);
    if (context === undefined) {
        throw new Error('useInteraction must be used within an InteractionProvider');
    }
    return context;
}

// 建筑术语配置接口
export interface ArchitectureTerm {
    id: string;
    term: string;
    description: string;
    targetId: string;
    coordinates: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    modalContent: ModalContent;
}
