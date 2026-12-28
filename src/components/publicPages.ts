import {compare,taxNote} from "./marketing";
export const publicPages:Record<string,{title:string;intro:string;image:string;sections?:string[][]}>={
  "book-demo":{title:"Book a restaurant POS demo",intro:"Tell us about your outlet. We’ll contact you to arrange a walkthrough.",image:"overview"},
  privacy:{title:"Enquiry privacy notice",intro:"How InnServe handles requests for demos and custom pricing.",image:"overview",sections:[
    ["What you share","The form asks for your name, mobile number, outlet and city. A quote also needs an outlet count. Business type, language, preferred time and requirements are optional. Please leave payment details and sensitive information out of your message."],
    ["How requests are handled","InnServe uses these details to respond, arrange a walkthrough or prepare a quote. If you choose Open WhatsApp, your details are passed to WhatsApp to prepare a message. InnServe receives it when you send it. For direct website submissions, the enquiry system stores the details with a timestamp and reference. The form does not book an appointment or process a payment."],
    ["Retention and requests","Direct submissions are retained in the enquiry system. WhatsApp messages are also subject to WhatsApp’s privacy settings. A fixed retention period has not been published. Call or email InnServe using the contacts below to ask about retention or request access, correction or deletion."],
    ["Site activity","Demo and WhatsApp buttons can record the page, button position and action, including form starts and successful saves. These events exclude the details you type. Your request details are sent separately when you submit."]
  ]},
  features:{title:"Explore InnServe features",intro:"Compare the tools for table service, kitchen orders, billing, staff and reporting.",image:"overview"},
  "restaurant-billing-software":{title:"Restaurant billing software",intro:"Preview a GST bill, apply a discount and settle a table with cash, UPI or card.",image:"checkout",sections:[
    ["A bill for table 1","Two paneer tikkas at ₹299 each come to ₹598. With the sample menu’s 5% GST, the tax is ₹29.90 and the total is ₹627.90."],
    ["Split and check the total","Choose a discount before collecting payment. With no discount, entering ₹500 by UPI leaves ₹127.90 for cash. Preview the receipt before confirming."],
    ["Printing","Open Preview / print bill to use the browser print dialog. Ask to test your exact printer, paper width and device during the demo."]
  ]},
  "kitchen-display-system":{title:"Kitchen display system",intro:"Follow a table order from the first note to the ready queue.",image:"stations",sections:[
    ["Keep the guest’s request visible","Enter two paneer tikkas and add “No onions” before sending the order. Ticket #1043 shows the quantity and note together."],
    ["Find the right station","Filter by hot kitchen, bar or cold station. The browser demo groups orders by menu category and item type. A mixed order can appear in several filters."],
    ["Hand off the order","Accept the ticket to start preparation. Mark ready when the order is complete and mark served after handoff. Status changes apply to the whole ticket."]
  ]},
  "bar-pos-software":{title:"Bar POS software",intro:"Organise drinks, serving sizes and prices for your bar menu.",image:"catalog",sections:[
    ["Set prices by serving","In the item editor, add a name and selling price. Enter variants such as a 30 ml pour or a 60 ml double with separate prices. Add a bottle size and price if you sell bottles."],
    ["Prepare for service","Check available drinks under Bar & drinks. Mark sold-out items unavailable and use the bar station filter to review tickets. Ask to see your own sizes and tax setup during a walkthrough."]
  ]},
  "cafe-pos-software":{title:"Café POS software",intro:"Take counter orders and keep the menu current through a busy takeaway shift.",image:"catalog",sections:[
    ["From counter to kitchen","Choose Takeaway, search for a cappuccino and add a note about the milk. Review the total and send the order to the kitchen without assigning a table."],
    ["When the last brownie sells","Mark it unavailable in the menu. It disappears from new order entry until you mark it available again."]
  ]},
  "what-is-a-kitchen-order-ticket":{title:"What is a kitchen order ticket?",intro:"A kitchen order ticket (KOT) tells the kitchen what to prepare and where the order belongs.",image:"ticket",sections:[
    ["Read a sample KOT","Ticket #1043 belongs to table 1. It lists two paneer tikkas and the note “No onions”. A bill shows what the customer owes. A KOT focuses on preparation."],
    ["Handle a change","Before sending an order, change the quantity or note in order entry. For an order already in progress, edit its items in Order detail and check the updated ticket with the kitchen before service."]
  ]},
  "restaurant-pos-cost":{title:"What does restaurant POS software cost?",intro:"Compare monthly and annual pricing and the questions to ask before buying equipment.",image:"checkout",sections:[
    ["Compare a full year","Core POS is ₹1,399 monthly or ₹12,000 billed once per year, equivalent to ₹1,000 per month. "+compare+" "+taxNote],
    ["Estimate the total","Ask for a written quote listing the number of outlets, terminals and staff accounts. Check whether you need to budget separately for devices, printers, installation, training or support."],
    ["Check renewal terms","Confirm the renewal date, cancellation process, refund terms and continued access to reports before subscribing."]
  ]}
};
