import { initializeSocketConnection } from "../service/chat.socket";
import { sendMessage, getChats, getMessages, deleteChat } from "../service/chat.api";
import { setChats, setCurrentChatId, setError, setLoading, createNewChat, replaceChat, removeChat, addNewMessage, addMessages } from "../chat.slice";
import { useDispatch } from "react-redux";
import { useCallback, useMemo } from "react";


export const useChat = () => {

    const dispatch = useDispatch()


    const handleSendMessage = useCallback(async function handleSendMessage({ message, chatId }) {
        const pendingMessageId = `pending-message-${Date.now()}`
        const pendingChatId = chatId || `pending-chat-${Date.now()}`

        try {
            dispatch(setLoading(true))
            dispatch(setError(null))

            if (!chatId) {
                dispatch(createNewChat({
                    chatId: pendingChatId,
                    title: "New chat",
                }))
                dispatch(setCurrentChatId(pendingChatId))
            }

            dispatch(addNewMessage({
                chatId: pendingChatId,
                id: pendingMessageId,
                content: message,
                role: "user",
            }))

            const data = await sendMessage({ message, chatId })
            const { chat, aiMessage } = data
            const resolvedChatId = chat._id

            if (!chatId) {
                dispatch(replaceChat({
                    oldChatId: pendingChatId,
                    chatId: chat._id,
                    title: chat.title,
                    lastUpdated: chat.updatedAt,
                }))
            }

            dispatch(addNewMessage({
                chatId: resolvedChatId,
                id: aiMessage._id,
                content: aiMessage.content,
                role: aiMessage.role,
            }))
            dispatch(setCurrentChatId(resolvedChatId))
        } catch (err) {
            dispatch(setError(err.response?.data?.message || "Failed to send message"))
        } finally {
            dispatch(setLoading(false))
        }
    }, [ dispatch ])

    const handleGetChats = useCallback(async function handleGetChats() {
        try {
            dispatch(setLoading(true))
            dispatch(setError(null))
            const data = await getChats()
            const { chats } = data
            dispatch(setChats(chats.reduce((acc, chat) => {
                acc[ chat._id ] = {
                    id: chat._id,
                    title: chat.title,
                    messages: [],
                    lastUpdated: chat.updatedAt,
                }
                return acc
            }, {})))
        } catch (err) {
            dispatch(setError(err.response?.data?.message || "Failed to load chats"))
        } finally {
            dispatch(setLoading(false))
        }
    }, [ dispatch ])

    const handleOpenChat = useCallback(async function handleOpenChat(chatId, chats) {

        if (chats[ chatId ]?.messages.length === 0) {
            try {
                dispatch(setLoading(true))
                dispatch(setError(null))
                const data = await getMessages(chatId)
                const { messages } = data

                const formattedMessages = messages.map(msg => ({
                    id: msg._id,
                    content: msg.content,
                    role: msg.role,
                }))

                dispatch(addMessages({
                    chatId,
                    messages: formattedMessages,
                }))
            } catch (err) {
                dispatch(setError(err.response?.data?.message || "Failed to load messages"))
            } finally {
                dispatch(setLoading(false))
            }
        }
        dispatch(setCurrentChatId(chatId))
    }, [ dispatch ])

    const handleStartNewChat = useCallback(function handleStartNewChat() {
        dispatch(setCurrentChatId(null))
        dispatch(setError(null))
    }, [ dispatch ])

    const handleDeleteChat = useCallback(async function handleDeleteChat(chatId) {
        try {
            dispatch(setLoading(true))
            dispatch(setError(null))
            await deleteChat(chatId)
            dispatch(removeChat(chatId))
        } catch (err) {
            dispatch(setError(err.response?.data?.message || "Failed to delete chat"))
        } finally {
            dispatch(setLoading(false))
        }
    }, [ dispatch ])

    return useMemo(() => ({
        initializeSocketConnection,
        handleSendMessage,
        handleGetChats,
        handleOpenChat,
        handleStartNewChat,
        handleDeleteChat
    }), [ handleSendMessage, handleGetChats, handleOpenChat, handleStartNewChat, handleDeleteChat ])

}
