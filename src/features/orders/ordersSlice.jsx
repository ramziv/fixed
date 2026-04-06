import { createSlice } from "@reduxjs/toolkit";

const savedOrders = JSON.parse(localStorage.getItem("orders")) || [];

const initialState = {
  orders: savedOrders,
};

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    placeOrder: (state, action) => {
      const order = {
        id: Date.now(),
        ...action.payload,
        status: "pending",
        date: new Date().toISOString(),
      };
      state.orders.push(order);
      localStorage.setItem("orders", JSON.stringify(state.orders));
    },
    updateOrderStatus: (state, action) => {
      const { id, status } = action.payload;
      const order = state.orders.find((o) => o.id === id);
      if (order) order.status = status;
      localStorage.setItem("orders", JSON.stringify(state.orders));
    },
    deleteOrder: (state, action) => {
      state.orders = state.orders.filter((o) => o.id !== action.payload);
      localStorage.setItem("orders", JSON.stringify(state.orders));
    },
  },
});

export const { placeOrder, updateOrderStatus, deleteOrder } = ordersSlice.actions;
export default ordersSlice.reducer;
