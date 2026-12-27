import { describe, expect, it } from 'vitest'
import { parseLotteryPrefill } from '@/constants/lotteryQueryParams'
import { LOTTERY_MAX_TICKETS } from '@/constants/lotteryTickets'

describe('parseLotteryPrefill', () => {
  it('reads seller and tickets', () => {
    expect(parseLotteryPrefill({ seller: 'samara', ticket: '2' })).toEqual({
      sellerId: 'samara',
      paidTickets: 2,
      hasSellerPrefill: true,
      hasTicketPrefill: true,
    })
  })

  it('matches the seller display name case-insensitively', () => {
    expect(parseLotteryPrefill({ seller: 'SAMARA' }).sellerId).toBe('samara')
  })

  it('uses the first value of a repeated param', () => {
    expect(parseLotteryPrefill({ seller: ['samara', 'x'], ticket: ['3', '9'] })).toMatchObject({
      sellerId: 'samara',
      paidTickets: 3,
    })
  })

  it('ignores unknown sellers and invalid tickets', () => {
    expect(parseLotteryPrefill({ seller: 'ninguem', ticket: '-1' })).toEqual({
      sellerId: '',
      paidTickets: 0,
      hasSellerPrefill: false,
      hasTicketPrefill: false,
    })
    expect(parseLotteryPrefill({ ticket: '2.5' }).paidTickets).toBe(0)
    expect(parseLotteryPrefill({ ticket: null }).paidTickets).toBe(0)
  })

  it('clamps tickets to the maximum', () => {
    expect(parseLotteryPrefill({ ticket: '9999' }).paidTickets).toBe(LOTTERY_MAX_TICKETS)
  })

  it('returns an empty prefill without params', () => {
    expect(parseLotteryPrefill({})).toMatchObject({
      hasSellerPrefill: false,
      hasTicketPrefill: false,
    })
  })
})
