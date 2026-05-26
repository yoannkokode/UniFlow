const chatService = require("../services/chat.service");
const { catchAsync } = require("../utils/catchAsync");
const { ApiResponse } = require("../utils/ApiResponse");

const getConversations = catchAsync(async (req, res) => {
  const conversations = await chatService.getConversations(req.user.id);
  res.json(ApiResponse.success("Mes conversations", conversations));
});

const getConversationById = catchAsync(async (req, res) => {
  const conversation = await chatService.getConversationById(req.params.id, req.user.id);
  res.json(ApiResponse.success("Conversation", conversation));
});

const getMessages = catchAsync(async (req, res) => {
  const messages = await chatService.getMessages(req.params.id, req.user.id);
  res.json(ApiResponse.success("Messages", messages));
});

const sendMessage = catchAsync(async (req, res) => {
  const { contenu } = req.body;
  const message = await chatService.sendMessage(req.params.id, req.user.id, contenu);
  res.status(201).json(ApiResponse.success("Message envoye", message));
});

module.exports = { getConversations, getConversationById, getMessages, sendMessage };