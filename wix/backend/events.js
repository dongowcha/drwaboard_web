/**
 * Wix Backend Events Handler
 * File path in Classic Wix Editor / Wix Studio IDE:
 *   Backend -> events.js
 *
 * Listens to Wix eCommerce Orders lifecycle events and reconciles each
 * custom Burn Away Cake line item (matched by `BA-...` orderRef) into the
 * `CustomCakeDesigns` CMS collection via `backend/customCakeDb.web`.
 *
 * Reference: docs/launch-wix-migration-runbook.md §6
 */
import { DESIGN_STATUSES, markDesignStatusByOrderRef } from 'backend/customCakeDb.web';

const ORDER_REF_REGEX = /^BA-[A-Z0-9-]{4,36}$/i;

function normalizeOrderRef(raw) {
  const trimmed = String(raw ?? '').trim().toUpperCase();
  return ORDER_REF_REGEX.test(trimmed) ? trimmed : null;
}

function extractOrderRefFromLineItem(item) {
  if (!item || typeof item !== 'object') return null;
  const candidates = [
    item?.catalogReference?.catalogItemId,
    item?.catalogReference?.options?.orderRef,
    item?.physicalProperties?.sku,
  ];
  for (const candidate of candidates) {
    const normalized = normalizeOrderRef(candidate);
    if (normalized) return normalized;
  }
  return null;
}

function toAmount(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

function extractLineItemAmount(item, order, totalLineItemsCount) {
  const afterTax = toAmount(item?.totalPriceAfterTax?.amount);
  if (afterTax !== null) return afterTax;

  const beforeTax = toAmount(item?.totalPriceBeforeTax?.amount);
  if (beforeTax !== null) return beforeTax;

  const qty = Math.max(1, Number(item?.quantity) || 1);
  const unitPrice = toAmount(item?.price?.amount) ?? toAmount(item?.priceData?.price);
  if (unitPrice !== null) return unitPrice * qty;

  if (totalLineItemsCount === 1) {
    return (
      toAmount(order?.priceSummary?.total?.amount) ??
      toAmount(order?.priceSummary?.subtotal?.amount)
    );
  }
  return null;
}

function extractBuyerContact(order) {
  const buyerEmail = String(
    order?.buyerInfo?.email ||
      order?.billingInfo?.contactDetails?.email ||
      order?.recipientInfo?.contactDetails?.email ||
      ''
  ).trim();

  const buyerPhone = String(
    order?.billingInfo?.contactDetails?.phone ||
      order?.shippingInfo?.logistics?.shippingDestination?.contactDetails?.phone ||
      order?.recipientInfo?.contactDetails?.phone ||
      order?.buyerInfo?.phone ||
      ''
  ).trim();

  return { buyerEmail, buyerPhone };
}

function extractOrderObject(event) {
  if (!event || typeof event !== 'object') return null;
  return event?.entity || event?.data?.order || event?.data?.entity || event?.order || event;
}

async function processOrderEvent(event, eventName, resolveStatus) {
  try {
    const order = extractOrderObject(event);
    if (!order || typeof order !== 'object') {
      console.warn(`[events:${eventName}] Missing order payload on event`);
      return { processed: 0, matchedOrderRefs: [] };
    }

    const lineItems = Array.isArray(order.lineItems) ? order.lineItems : [];
    if (lineItems.length === 0) {
      return { processed: 0, matchedOrderRefs: [] };
    }

    const wixOrderId = String(order._id || order.id || '').trim();
    const wixOrderNumber = order.number != null ? String(order.number).trim() : '';
    const { buyerEmail, buyerPhone } = extractBuyerContact(order);
    const targetStatus = resolveStatus(order);
    const seenOrderRefs = new Set();
    const results = [];

    for (const item of lineItems) {
      const orderRef = extractOrderRefFromLineItem(item);
      if (!orderRef || seenOrderRefs.has(orderRef)) continue;
      seenOrderRefs.add(orderRef);

      const quantity = Number(item?.quantity) || 1;
      if (quantity > 1) {
        console.warn(`[events:${eventName}] Custom cake line item has quantity > 1`, {
          orderRef,
          wixOrderId,
          wixOrderNumber,
          quantity,
        });
      }

      const paidAmountHkd = extractLineItemAmount(item, order, lineItems.length);
      const paidCurrency = String(
        item?.totalPriceAfterTax?.currency ||
          item?.price?.currency ||
          order?.currency ||
          order?.priceSummary?.total?.currency ||
          'HKD'
      )
        .trim()
        .toUpperCase();

      if (paidCurrency && paidCurrency !== 'HKD') {
        console.warn(`[events:${eventName}] Unexpected order currency for custom cake`, {
          orderRef,
          wixOrderId,
          wixOrderNumber,
          paidCurrency,
        });
      }

      const opts = item?.catalogReference?.options || {};
      const patch = {
        status: targetStatus,
        wixOrderId,
        wixOrderNumber,
        paidAmountHkd,
        paidCurrency,
        buyerEmail,
        buyerPhone,
        ...(targetStatus === DESIGN_STATUSES.PAID
          ? {
              paidAt:
                order?.updatedDate || event?.metadata?.eventTime || new Date().toISOString(),
            }
          : {}),
        // Fallback metadata for reconciliation stub if pre-cart design save was skipped
        shape: opts.shape,
        size: opts.size,
        extraColors: opts.extraColors,
        flower: opts.flower,
        bow: opts.bow,
        alphaQty: opts.alphaQty,
        caramel: opts.caramel,
        ganache: opts.ganache,
      };

      const updateRes = await markDesignStatusByOrderRef(orderRef, patch);
      results.push({ orderRef, updated: Boolean(updateRes?.updated), createdStub: Boolean(updateRes?.createdStub) });

      console.info(`[events:${eventName}] Reconciled custom cake order`, {
        orderRef,
        status: targetStatus,
        wixOrderId,
        wixOrderNumber,
        paidAmountHkd,
        paidCurrency,
        hasBuyerEmail: Boolean(buyerEmail),
        hasBuyerPhone: Boolean(buyerPhone),
        updated: Boolean(updateRes?.updated),
        createdStub: Boolean(updateRes?.createdStub),
      });
    }

    return {
      processed: results.length,
      matchedOrderRefs: results.map((r) => r.orderRef),
      results,
    };
  } catch (err) {
    console.error(`[events:${eventName}] Unhandled error while reconciling order event:`, {
      message: err?.message || String(err),
    });
    return { processed: 0, matchedOrderRefs: [], error: err?.message || String(err) };
  }
}

export async function wixEcomOrders_onOrderApproved(event) {
  return processOrderEvent(event, 'onOrderApproved', (order) => {
    const paymentStatus = String(order?.paymentStatus || '').trim().toUpperCase();
    return paymentStatus === 'PAID' ? DESIGN_STATUSES.PAID : DESIGN_STATUSES.IN_CART;
  });
}

export async function wixEcomOrders_onOrderPaid(event) {
  return processOrderEvent(event, 'onOrderPaid', () => DESIGN_STATUSES.PAID);
}

export async function wixEcomOrders_onOrderCanceled(event) {
  return processOrderEvent(event, 'onOrderCanceled', () => DESIGN_STATUSES.CANCELLED);
}
