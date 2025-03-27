import { Head, useForm, usePage } from '@inertiajs/react';

import HeadingSmall from '@/components/heading-small';
import ConfigurationLayout from '@/layouts/configuration/layout';

export default function PlatFormUrl({ urls, categories }) {

    return (
        <ConfigurationLayout>
            <Head title="Crm Configuration" />
            <div className="space-y-6">
                <HeadingSmall title="Crm Configuration"/>
                <p className="text-gray-600">
                    A CRM (Customer Relationship Management) system is the heart of any customer-focused business.
                    It empowers teams to build meaningful relationships, streamline processes, and drive growth by
                    centralizing customer data and interactions. With the right configuration, your CRM becomes
                    a powerful tool to unlock insights, enhance productivity, and deliver exceptional customer experiences.
                </p>
            </div>
        </ConfigurationLayout>
    );
}
