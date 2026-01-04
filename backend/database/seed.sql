-- Seed Data for Skill Trade Portal (PostgreSQL)
-- This file contains test data matching the frontend mock data

-- Insert Service Categories
INSERT INTO service_categories (id, name, icon) VALUES
('carpentry', 'Carpentry', 'hammer'),
('tailoring', 'Tailoring', 'cut'),
('plumbing', 'Plumbing', 'water'),
('electrical', 'Electrical', 'flash'),
('tutoring', 'Tutoring', 'school'),
('digital', 'Digital Services', 'desktop'),
('cleaning', 'Cleaning', 'broom'),
('painting', 'Painting', 'brush'),
('gardening', 'Gardening', 'leaf'),
('cooking', 'Cooking', 'restaurant'),
('driving', 'Driving', 'car'),
('delivery', 'Delivery', 'cube'),
('photography', 'Photography', 'camera'),
('beauty', 'Beauty & Personal Care', 'flower'),
('repair', 'Repairs & Maintenance', 'build'),
('moving', 'Moving & Packing', 'cube-outline'),
('pet', 'Pet Care', 'paw'),
('fitness', 'Fitness & Training', 'fitness'),
('music', 'Music Lessons', 'musical-notes'),
('others', 'Others', 'ellipsis-horizontal')
ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, icon=EXCLUDED.icon;

-- Insert Test Users (matching frontend test credentials)
-- Password is hashed version of: customer123, worker123, admin123
-- Using bcrypt hash: $2b$10$... (in production, use proper hashing)
INSERT INTO users (id, name, email, password, phone, role, avatar, notifications, language, status, verification) VALUES
-- Customer
('c1', 'Jane Doe', 'jane.doe@example.com', '$2b$10$rQ8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', '+1 (555) 123-4567', 'customer', 'https://randomuser.me/api/portraits/women/44.jpg', TRUE, 'English', 'Active', NULL),
-- Worker
('w1', 'Alex Thompson', 'alex.t@example.com', '$2b$10$wO8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', '+1 (555) 987-6543', 'worker', 'https://randomuser.me/api/portraits/men/32.jpg', TRUE, 'English', 'Active', 'Verified'),
-- Admin
('a1', 'Admin User', 'admin@skilltradeportal.com', '$2b$10$aO8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', NULL, 'admin', 'https://randomuser.me/api/portraits/women/68.jpg', TRUE, 'English', 'Active', NULL),
-- Additional Workers
('w2', 'David Lee', 'david.lee@example.com', '$2b$10$dO8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', '+1 (555) 111-2222', 'worker', 'https://randomuser.me/api/portraits/men/52.jpg', TRUE, 'English', 'Active', 'Verified'),
('w3', 'Mike Chen', 'mike.chen@example.com', '$2b$10$mO8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', '+1 (555) 222-3333', 'worker', 'https://randomuser.me/api/portraits/men/67.jpg', TRUE, 'English', 'Active', 'Verified'),
('w4', 'Ahmed Khan', 'ahmed.khan@example.com', '$2b$10$hO8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', '+1 (555) 333-4444', 'worker', 'https://randomuser.me/api/portraits/men/22.jpg', TRUE, 'English', 'Active', 'Verified'),
-- Additional Customers
('c2', 'Bob Smith', 'bob.smith@example.com', '$2b$10$bO8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', '+1 (555) 444-5555', 'customer', 'https://randomuser.me/api/portraits/men/45.jpg', TRUE, 'English', 'Active', NULL),
('c3', 'Alice Johnson', 'alice.j@example.com', '$2b$10$iO8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', '+1 (555) 555-6666', 'customer', 'https://randomuser.me/api/portraits/women/33.jpg', TRUE, 'English', 'Active', NULL),
-- Admin Users List (for admin view)
('u1', 'Alice Smith', 'alice.s@example.com', '$2b$10$iO8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', '+1 (555) 666-7777', 'customer', NULL, TRUE, 'English', 'Active', NULL),
('u2', 'Bob Johnson', 'bob.j@example.com', '$2b$10$bO8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', '+1 (555) 777-8888', 'worker', NULL, TRUE, 'English', 'Active', 'Verified'),
('u3', 'Charlie Brown', 'charlie.b@example.com', '$2b$10$cO8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', '+1 (555) 888-9999', 'customer', NULL, TRUE, 'English', 'Blocked', NULL),
('u4', 'Diana Miller', 'diana.m@example.com', '$2b$10$dO8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', '+1 (555) 999-0000', 'worker', NULL, TRUE, 'English', 'Pending', 'Pending'),
('u5', 'Eve Davis', 'eve.d@example.com', '$2b$10$eO8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', '+1 (555) 000-1111', 'customer', NULL, TRUE, 'English', 'Active', NULL),
('u6', 'Frank White', 'frank.w@example.com', '$2b$10$fO8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', '+1 (555) 111-2222', 'worker', NULL, TRUE, 'English', 'Active', 'Pending'),
('u7', 'Grace Taylor', 'grace.t@example.com', '$2b$10$gO8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', '+1 (555) 222-3333', 'worker', NULL, TRUE, 'English', 'Active', 'Verified'),
('u8', 'Henry Wilson', 'henry.w@example.com', '$2b$10$hO8K8K8K8K8K8K8K8K8K.O8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K', '+1 (555) 333-4444', 'customer', NULL, TRUE, 'English', 'Active', NULL)
ON CONFLICT (id) DO UPDATE SET 
    name=EXCLUDED.name, 
    email=EXCLUDED.email, 
    phone=EXCLUDED.phone,
    avatar=EXCLUDED.avatar;

-- Update Worker specific fields
UPDATE users SET 
    experience = 'With over 10 years of dedicated experience in general contracting and home maintenance, I specialize in delivering high-quality, reliable service. My expertise spans across plumbing, electrical work, carpentry, and detailed renovation projects. I am committed to efficient problem-solving and ensuring client satisfaction with every task, big or small.',
    rating = 4.8,
    review_count = 3,
    jobs_assigned = 3,
    jobs_completed = 12
WHERE id = 'w1';

UPDATE users SET 
    rating = 4.5,
    review_count = 5,
    jobs_assigned = 8,
    jobs_completed = 15
WHERE id = 'w2';

UPDATE users SET 
    rating = 4.9,
    review_count = 12,
    jobs_assigned = 10,
    jobs_completed = 20
WHERE id = 'w3';

UPDATE users SET 
    rating = 4.7,
    review_count = 7,
    jobs_assigned = 5,
    jobs_completed = 10
WHERE id = 'w4';

-- Insert Worker Skills
INSERT INTO worker_skills (worker_id, skill_name) VALUES
('w1', 'Plumbing'),
('w1', 'Electrical Wiring'),
('w1', 'Carpentry'),
('w1', 'HVAC Repair'),
('w1', 'Tile Installation'),
('w1', 'Painting'),
('w1', 'Drywall Repair'),
('w1', 'Appliance Repair'),
('w1', 'Home Renovation'),
('w1', 'Gardening'),
('w2', 'Plumbing'),
('w2', 'Pipe Fitting'),
('w3', 'Carpentry'),
('w3', 'Woodwork'),
('w3', 'Furniture Repair'),
('w4', 'Tailoring'),
('w4', 'Alterations'),
('w4', 'Dress Making')
ON CONFLICT (worker_id, skill_name) DO NOTHING;

-- Insert Requests
INSERT INTO requests (id, customer_id, service_type, category_id, date, time, location, description, status, worker_id, rating, comment) VALUES
('req1', 'c1', 'Plumbing Repair', 'plumbing', '2023-10-26', '10:00:00', '123 Main St, City', 'Leaky kitchen faucet needs urgent repair. Water is dripping constantly and forming a small puddle under the sink.', 'assigned', 'w2', NULL, NULL),
('req2', 'c1', 'Electrical Wiring', 'electrical', '2023-10-25', '14:30:00', '456 Oak Ave, Somewhere', 'Installation of new power outlets in the living room.', 'pending', NULL, NULL, NULL),
('req3', 'c1', 'Custom Carpentry', 'carpentry', '2023-10-23', '09:00:00', '789 Pine Ln, Nowhere', 'Install three wall-mounted shelves in the study room.', 'completed', 'w3', NULL, NULL),
('req4', 'c2', 'Digital Marketing', 'digital', '2023-10-22', '11:45:00', '101 Elm Rd, Anytown', 'Need help setting up Google Ads for a new business.', 'pending', NULL, NULL, NULL),
('req5', 'c1', 'Tailoring Service', 'tailoring', '2023-10-21', '15:00:00', '202 Birch St, Somewhere', 'Alterations for a wedding dress. Needs to be shortened and taken in at the waist.', 'assigned', 'w4', NULL, NULL),
('ar1', 'c1', 'Plumbing Repair', 'plumbing', '2024-07-15', '14:00:00', '123 Main St, Anytown', 'Leaky faucet in the kitchen. Needs urgent repair.', 'pending', NULL, NULL, NULL),
('ar2', 'c2', 'Electrical Wiring', 'electrical', '2024-07-18', '10:00:00', '456 Oak Ave, Somewhere', 'Installation of new power outlets in the living room.', 'assigned', 'w2', NULL, NULL),
('ar3', 'c3', 'Carpentry - Shelf Installation', 'carpentry', '2024-07-10', '09:00:00', '789 Pine Ln, Nowhere', 'Install three wall-mounted shelves in the study room.', 'completed', 'w3', NULL, NULL),
('ar4', 'c2', 'Digital Marketing Consult', 'digital', '2024-07-20', '15:00:00', '101 Elm Rd, Anytown', 'Need help setting up Google Ads for a new business.', 'pending', NULL, NULL, NULL),
('ar5', 'c1', 'Tailoring - Dress Alteration', 'tailoring', '2024-07-12', '11:00:00', '202 Birch St, Somewhere', 'Alterations for a wedding dress. Needs to be shortened and taken in at the waist.', 'cancelled', NULL, NULL, NULL),
('ar6', 'c2', 'Tutoring - Math (Algebra)', 'tutoring', '2024-07-22', '16:00:00', '303 Cedar Dr, Nowhere', 'Weekly algebra tutoring for high school student.', 'pending', NULL, NULL, NULL),
('ar7', 'c3', 'Garden Landscaping', 'carpentry', '2024-07-25', '08:00:00', '404 Willow Way, Greenfield', 'Redesign backyard garden, including new flower beds and lawn care.', 'pending', NULL, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET 
    status=EXCLUDED.status,
    worker_id=EXCLUDED.worker_id;

-- Insert Jobs
INSERT INTO jobs (id, request_id, worker_id, customer_id, service_type, date, location, status) VALUES
('job1', 'req1', 'w2', 'c1', 'Plumbing Repair', '2023-10-26', '123 Main St, City', 'assigned'),
('job2', 'req5', 'w4', 'c1', 'Tailoring Service', '2023-10-21', '202 Birch St, Somewhere', 'assigned'),
('job3', 'ar2', 'w2', 'c2', 'Electrical Wiring', '2024-07-18', '456 Oak Ave, Somewhere', 'assigned'),
('job4', 'ar3', 'w3', 'c3', 'Carpentry - Shelf Installation', '2024-07-10', '789 Pine Ln, Nowhere', 'completed')
ON CONFLICT (id) DO UPDATE SET status=EXCLUDED.status;

-- Insert Conversations
INSERT INTO conversations (id, customer_id, worker_id, request_id, last_message, last_message_time, unread_count) VALUES
('conv1', 'c1', 'w2', 'req1', 'Sure, I''ll send one now.', '2023-10-26 10:12:00', 0),
('conv2', 'c1', 'w4', 'req5', 'I''ll be there at 3 PM.', '2023-10-21 15:00:00', 2)
ON CONFLICT (id) DO UPDATE SET 
    last_message=EXCLUDED.last_message,
    last_message_time=EXCLUDED.last_message_time,
    unread_count=EXCLUDED.unread_count;

-- Insert Messages
INSERT INTO messages (id, conversation_id, sender_id, receiver_id, message_text, message_type, is_from_worker, is_read, created_at) VALUES
('msg1', 'conv1', 'w2', 'c1', 'Hi there! I''m your assigned worker for the plumbing request.', 'text', TRUE, TRUE, '2023-10-26 10:00:00'),
('msg2', 'conv1', 'c1', 'w2', 'Great! Thanks for letting me know. When can you come?', 'text', FALSE, TRUE, '2023-10-26 10:02:00'),
('msg3', 'conv1', 'w2', 'c1', 'I can be there tomorrow between 9 AM and 11 AM. Does that work for you?', 'text', TRUE, TRUE, '2023-10-26 10:05:00'),
('msg4', 'conv1', 'c1', 'w2', 'Yes, that works perfectly. See you then!', 'text', FALSE, TRUE, '2023-10-26 10:07:00'),
('msg5', 'conv1', 'w2', 'c1', 'Okay, I''ll confirm. Please ensure someone is available at the address. Also, if you could send a picture of the leaking pipe, that would be helpful.', 'text', TRUE, TRUE, '2023-10-26 10:10:00'),
('msg6', 'conv1', 'c1', 'w2', 'Sure, I''ll send one now. Looking forward to getting this fixed.', 'text', FALSE, FALSE, '2023-10-26 10:12:00'),
('msg7', 'conv2', 'w4', 'c1', 'Hi! I am on my way to your location now.', 'text', TRUE, TRUE, '2023-10-21 14:50:00'),
('msg8', 'conv2', 'c1', 'w4', 'Great! Thanks for the update. See you soon.', 'text', FALSE, TRUE, '2023-10-21 14:52:00'),
('msg9', 'conv2', 'w4', 'c1', 'I''ll be there at 3 PM.', 'text', TRUE, FALSE, '2023-10-21 15:00:00')
ON CONFLICT (id) DO UPDATE SET message_text=EXCLUDED.message_text;

-- Insert Worker Documents
INSERT INTO worker_documents (worker_id, document_name, document_type, file_url) VALUES
('u2', 'ID Card', 'identification', 'mock://documents/id-card.pdf'),
('u2', 'License', 'license', 'mock://documents/license.pdf'),
('u4', 'ID Card', 'identification', 'mock://documents/id-card.pdf'),
('u6', 'ID Card', 'identification', 'mock://documents/id-card.pdf'),
('u6', 'License', 'license', 'mock://documents/license.pdf'),
('u6', 'Certificate', 'certificate', 'mock://documents/certificate.pdf'),
('u7', 'ID Card', 'identification', 'mock://documents/id-card.pdf'),
('u7', 'License', 'license', 'mock://documents/license.pdf')
ON CONFLICT DO NOTHING;

-- Insert Reviews
INSERT INTO reviews (request_id, worker_id, customer_id, rating, comment, created_at) VALUES
('req3', 'w3', 'c1', 5, 'Exceptional service! Quick response and fixed my leaky faucet perfectly. Very professional.', '2023-10-24 10:00:00'),
('req3', 'w3', 'c1', 4, 'Excellent work on the electrical wiring. A bit delayed but the quality was top-notch.', '2023-10-24 11:00:00'),
('req3', 'w3', 'c1', 5, 'Highly recommend! He installed my new shelves flawlessly and cleaned up thoroughly afterward.', '2023-10-24 12:00:00')
ON CONFLICT DO NOTHING;

-- Insert Admin Stats
INSERT INTO admin_stats (id, total_users, pending_requests, active_jobs, completed_jobs, cancelled_requests) VALUES
(1, 2450, 125, 8, 0, 1)
ON CONFLICT (id) DO UPDATE SET 
    total_users=EXCLUDED.total_users,
    pending_requests=EXCLUDED.pending_requests,
    active_jobs=EXCLUDED.active_jobs;
