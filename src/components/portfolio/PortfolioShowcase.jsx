"use client";
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import SEOShowcase from './SEO';
import SocialMediaShowcase from './SocialMediaShowcase';
import ReelsSection from './ReelsSection';
import Link from 'next/link';
import { Breadcrumb, BreadcrumbList, BreadcrumbItem } from '@/components/ui/breadcrumb';
import { cn } from '@/lib/utils';
import PortfolioWebsite from './PortfolioWebsite';

const PortfolioShowcase = () => {
  const [data, setData] = useState({
    creatives: [],
    reels: [],
    websites: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const config = {
          method: 'get',
          maxBodyLength: Infinity,
          url: '/api/getproject',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        };

        const response = await axios.request(config);
        setData(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setError('Failed to load portfolio data.');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div>
      <div className="relative flex min-h-[50vh] w-full items-center justify-center bg-white dark:bg-black pt-32 pb-16 px-4">
        <div
          className={cn(
            "absolute inset-0",
            "[background-size:40px_40px]",
            "[background-image:linear-gradient(to_right,#e4e4e7_1px,transparent_1px),linear-gradient(to_bottom,#e4e4e7_1px,transparent_1px)]",
            "dark:[background-image:linear-gradient(to_right,#262626_1px,transparent_1px),linear-gradient(to_bottom,#262626_1px,transparent_1px)]"
          )}
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)] dark:bg-black" />

        <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center justify-center text-center space-y-4">
          <h1 className="relative z-20 text-neutral-900 dark:text-white text-3xl sm:text-4xl lg:text-5xl custom-black leading-tight">
            Our Portfolio – Digital Marketing, Website Design &amp; Development Projects
          </h1>

          <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-300 max-w-3xl leading-relaxed">
            Explore the work we&apos;ve delivered for businesses across different industries. From
            ecommerce websites and custom web applications to social media creatives and video
            content, our portfolio reflects the practical experience and creative approach behind
            every project.
          </p>

          <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-300 max-w-3xl leading-relaxed">
            We focus on building digital experiences that are easy to use, aligned with business
            goals, and designed to support long-term growth.
          </p>

          <div className="pt-2">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <Link href="/" className="text-black dark:text-white hover:underline font-semibold">
                    Home
                  </Link>
                  <span className="mx-1 text-neutral-400">/</span>
                </BreadcrumbItem>
                <BreadcrumbItem>
                  <Link href="/portfolio" className="text-black dark:text-white hover:underline font-semibold">
                    Portfolio
                  </Link>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500 font-medium">Loading portfolio projects...</div>
      ) : error ? (
        <div className="text-center py-20 text-red-500">{error}</div>
      ) : (
        <>
          {/* <SEOShowcase /> */}
          <PortfolioWebsite projects={data.websites} />
          <SocialMediaShowcase creatives={data.creatives} />
          <ReelsSection reels={data.reels} />
        </>
      )}
    </div>
  );
};

export default PortfolioShowcase;
