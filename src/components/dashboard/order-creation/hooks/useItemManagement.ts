
import { useState } from 'react';
import { OrderItem } from '../types/orderTypes';

export const useItemManagement = (
  orderData: { items: OrderItem[] },
  updateOrderData: (updates: any) => void,
  selectedService: string,
  serviceItems: any[] // Add serviceItems as parameter
) => {
  const updateItemQuantity = (itemId: string, change: number) => {
    const currentItems = [...orderData.items];
    const existingIndex = currentItems.findIndex(i => i.id === itemId);
    
    // Find the item from the dynamic serviceItems array
    const item = serviceItems.find(i => i.id === itemId);
    
    if (!item) {
      console.error('Item not found:', itemId);
      return;
    }

    if (existingIndex >= 0) {
      const newQuantity = currentItems[existingIndex].quantity + change;
      if (newQuantity <= 0) {
        currentItems.splice(existingIndex, 1);
      } else {
        currentItems[existingIndex].quantity = newQuantity;
      }
    } else if (change > 0) {
      currentItems.push({
        id: itemId,
        name: item.name,
        price: Number(item.price),
        quantity: 1,
        service: selectedService
      });
    }

    updateOrderData({ items: currentItems });
  };

  const totalItems = orderData.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return {
    updateItemQuantity,
    totalItems,
    totalPrice
  };
};
