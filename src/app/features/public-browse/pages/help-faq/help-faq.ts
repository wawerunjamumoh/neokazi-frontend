import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface FaqItem {
  category: 'Renting & Buying' | 'Viewings' | 'Property Owners';
  question: string;
  answer: string;
}

@Component({
  selector: 'app-help-faq',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './help-faq.html',
})
export class HelpFaq {
  selectedCategory = signal<string>('All');
  openIndex = signal<number | null>(0);

  categories = ['All', 'Renting & Buying', 'Viewings', 'Property Owners'];

  faqs: FaqItem[] = [
    {
      category: 'Viewings',
      question: 'How do I book a property viewing?',
      answer: 'Open any property listing and click "Book Viewing", or reach out directly via our WhatsApp or phone line in the footer. Our team will confirm a convenient date and time with you.',
    },
    {
      category: 'Renting & Buying',
      question: 'Are all properties on Neo Kazi Services verified?',
      answer: 'Yes. We verify ownership documents and inspect every property before publishing it on our platform so you can inquire with confidence.',
    },
    {
      category: 'Renting & Buying',
      question: 'What documents are required when renting an apartment?',
      answer: 'Typically, you will need a valid National ID or Passport, KRA PIN certificate, and proof of income or employment. Specific requirements may vary slightly depending on the landlord.',
    },
    {
      category: 'Property Owners',
      question: 'How can I list my property for sale or rent?',
      answer: 'Create an account, request agent/owner workspace access, or contact our team directly through the Contact Us page. We handle listing photography, verification, and tenant/buyer screening.',
    },
    {
      category: 'Renting & Buying',
      question: 'Do you offer short-term or weekend stays?',
      answer: 'Yes, we feature furnished apartments and homes available for short-term and weekend stays alongside long-term rentals and properties for sale.',
    },
  ];

  filteredFaqs = computed(() => {
    const cat = this.selectedCategory();
    return cat === 'All' ? this.faqs : this.faqs.filter((f) => f.category === cat);
  });

  toggle(index: number): void {
    this.openIndex.update((curr) => (curr === index ? null : index));
  }
}
